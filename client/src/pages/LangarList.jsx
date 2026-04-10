import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const LIVE_INFO = {
  active:      { label:'🟢 Open Now',    bg:'#D1FAE5', color:'#065F46' },
  ending_soon: { label:'🟡 Ending Soon', bg:'#FEF3C7', color:'#92400E' },
  upcoming:    { label:'🔵 Upcoming',    bg:'#EDE9FE', color:'#5B21B6' },
  closed:      { label:'⚫ Closed',      bg:'#F3F4F6', color:'#6B7280' },
};

const fmt12 = (t) => {
  if (!t) return '';
  const [h, m] = t.toString().slice(0,5).split(':');
  const hr = parseInt(h);
  return `${hr > 12 ? hr - 12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
};

function LangarCard({ langar, isLoggedIn }) {
  const live = LIVE_INFO[langar.live_status] || LIVE_INFO.upcoming;
  const navigate = useNavigate();

  const handleClick = () => {
    if (!isLoggedIn) {
      toast('Please login to see full details 🔒', { icon: '🔑' });
      navigate('/login');
      return;
    }
    navigate(`/langar/${langar.id}`);
  };

  return (
    <div onClick={handleClick} className="card card-hover" style={{ cursor:'pointer', overflow:'hidden' }}>
      {/* Photo */}
      {langar.photo_url ? (
        <div style={{ height:160, overflow:'hidden', position:'relative' }}>
          <img src={langar.photo_url} alt={langar.title} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          <div style={{ position:'absolute', top:10, left:10 }}>
            <span style={{ ...live, padding:'4px 10px', borderRadius:20, fontSize:12, fontWeight:700 }}>{live.label}</span>
          </div>
          {langar.org_verified && (
            <div style={{ position:'absolute', top:10, right:10, background:'var(--saffron)', color:'#fff', borderRadius:20, padding:'3px 10px', fontSize:11, fontWeight:800 }}>✔ Verified</div>
          )}
        </div>
      ) : (
        <div style={{ height:80, background:'linear-gradient(135deg,#FFF3E8,#FFE0C0)', display:'flex', alignItems:'center', justifyContent:'center', position:'relative' }}>
          <span style={{ fontSize:40 }}>🍽️</span>
          <div style={{ position:'absolute', top:10, left:10 }}>
            <span style={{ ...live, padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:700 }}>{live.label}</span>
          </div>
        </div>
      )}

      <div style={{ padding:'14px 16px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8, marginBottom:6 }}>
          <h3 style={{ fontSize:15, fontWeight:700, lineHeight:1.3, flex:1 }}>{langar.title}</h3>
          {langar.avg_rating > 0 && (
            <span style={{ fontSize:12, color:'var(--saffron)', fontWeight:700, whiteSpace:'nowrap' }}>
              ⭐ {parseFloat(langar.avg_rating).toFixed(1)}
            </span>
          )}
        </div>

        <div style={{ display:'flex', gap:12, fontSize:13, color:'var(--text2)', marginBottom:6, flexWrap:'wrap' }}>
          <span>🕐 {fmt12(langar.time_start)} – {fmt12(langar.time_end)}</span>
          {langar.distance_km !== undefined && (
            <span style={{ color:'var(--saffron)', fontWeight:600 }}>📏 {langar.distance_km.toFixed(1)} km</span>
          )}
        </div>

        <p style={{ fontSize:13, color:'var(--text2)', marginBottom:8, display:'-webkit-box', WebkitLineClamp:1, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
          📍 {langar.address}
        </p>

        <div style={{ display:'flex', gap:8, alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', gap:6 }}>
            <span style={{ background:'var(--cream2)', borderRadius:20, padding:'2px 10px', fontSize:11, fontWeight:600, color:'var(--text2)' }}>
              {langar.langar_type === 'daily' ? '🔄 Daily' : langar.langar_type === 'weekly' ? '📆 Weekly' : '⭐ Special'}
            </span>
            {langar.like_count > 0 && (
              <span style={{ fontSize:12, color:'var(--text3)' }}>👍 {langar.like_count}</span>
            )}
          </div>
          <span style={{ fontSize:13, color:'var(--saffron)', fontWeight:700 }}>
            {isLoggedIn ? 'View Details →' : '🔑 Login to View →'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function LangarList() {
  const { isLoggedIn } = useAuth();
  const [langars,  setLangars]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [userPos,  setUserPos]  = useState(null);
  const [radius,   setRadius]   = useState(5);
  const [typeF,    setTypeF]    = useState('all');
  const [statusF,  setStatusF]  = useState('all');
  const [search,   setSearch]   = useState('');
  const [hungerMode, setHungerMode] = useState(false);

  const fetchLangars = async (lat, lng) => {
    setLoading(true);
    try {
      const params = { ...(lat && { lat, lng, radius }), ...(typeF !== 'all' && { type: typeF }) };
      const { data } = hungerMode && lat
        ? await axios.get('/api/langars/hunger-mode', { params: { lat, lng } })
        : await axios.get('/api/langars/nearby', { params: lat ? { lat, lng, radius, ...(typeF !== 'all' && { type: typeF }) } : {} });
      let rows = data.langars || [];
      if (statusF !== 'all') rows = rows.filter(r => r.live_status === statusF);
      if (search.trim()) rows = rows.filter(r => r.title.toLowerCase().includes(search.toLowerCase()) || r.address.toLowerCase().includes(search.toLowerCase()));
      setLangars(rows);
    } catch { toast.error('Could not load langars'); }
    finally { setLoading(false); }
  };

  const geolocate = () => {
    if (!navigator.geolocation) { fetchLangars(null, null); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setUserPos([coords.latitude, coords.longitude]); fetchLangars(coords.latitude, coords.longitude); },
      () => { toast('Location not available, showing all', { icon:'📍' }); fetchLangars(null, null); }
    );
  };

  useEffect(() => { geolocate(); }, [radius, typeF, statusF, hungerMode]);

  const displayed = search.trim()
    ? langars.filter(l => l.title.toLowerCase().includes(search.toLowerCase()) || l.address.toLowerCase().includes(search.toLowerCase()))
    : langars;

  return (
    <div style={{ maxWidth:1100, margin:'0 auto', padding:'20px 16px' }}>
      {/* Header */}
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:'clamp(22px,4vw,30px)', fontWeight:800, marginBottom:4 }}>🍽️ Find Langar</h1>
        <p style={{ color:'var(--text2)', fontSize:14 }}>Free food, near you, right now</p>
      </div>

      {/* Search bar */}
      <div style={{ position:'relative', marginBottom:16 }}>
        <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:18 }}>🔍</span>
        <input
          className="input"
          placeholder="Search by name or area..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ paddingLeft:44, fontSize:15 }}
        />
      </div>

      {/* Filters row */}
      <div style={{ display:'flex', gap:8, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
        <button onClick={geolocate} className="btn-secondary" style={{ fontSize:13, padding:'9px 14px' }}>📍 Near Me</button>

        <button onClick={() => setHungerMode(h => !h)}
          style={{ background: hungerMode ? '#EF4444' : '#FF6B00', color:'#fff', border:'none', borderRadius:12,
            padding:'9px 14px', fontSize:13, fontWeight:700, cursor:'pointer' }}>
          {hungerMode ? '✕ Exit' : '🔥 Hunger Mode'}
        </button>

        <select value={radius} onChange={e => setRadius(+e.target.value)}
          style={{ padding:'9px 12px', borderRadius:12, border:'2px solid var(--border)', background:'#fff', fontSize:13, color:'var(--text1)' }}>
          {[2,5,10,20].map(d => <option key={d} value={d}>Within {d} km</option>)}
        </select>

        <select value={typeF} onChange={e => setTypeF(e.target.value)}
          style={{ padding:'9px 12px', borderRadius:12, border:'2px solid var(--border)', background:'#fff', fontSize:13, color:'var(--text1)' }}>
          <option value="all">All Types</option>
          <option value="daily">🔄 Daily</option>
          <option value="weekly">📆 Weekly</option>
          <option value="special">⭐ Special</option>
        </select>

        <select value={statusF} onChange={e => setStatusF(e.target.value)}
          style={{ padding:'9px 12px', borderRadius:12, border:'2px solid var(--border)', background:'#fff', fontSize:13, color:'var(--text1)' }}>
          <option value="all">All Status</option>
          <option value="active">🟢 Open Now</option>
          <option value="upcoming">🔵 Upcoming</option>
          <option value="ending_soon">🟡 Ending Soon</option>
        </select>

        <span style={{ marginLeft:'auto', fontSize:13, color:'var(--text3)' }}>
          {loading ? '⏳ Loading...' : `${displayed.length} found`}
        </span>
      </div>

      {/* Hunger mode banner */}
      {hungerMode && (
        <div style={{ background:'linear-gradient(90deg,#EF4444,#FF6B00)', padding:'12px 20px', borderRadius:14, marginBottom:16, color:'#fff', fontWeight:700, textAlign:'center', fontSize:15 }}>
          🔥 Hunger Mode — Showing nearest active langars only
        </div>
      )}

      {/* Login prompt */}
      {!isLoggedIn && (
        <div style={{ background:'linear-gradient(135deg,#FFF3E8,#FFE8CC)', border:'1px solid rgba(255,107,0,.2)', borderRadius:14, padding:'14px 18px', marginBottom:20, display:'flex', alignItems:'center', gap:14, flexWrap:'wrap' }}>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:700, fontSize:14, marginBottom:2 }}>🔑 Login to see full details</div>
            <div style={{ fontSize:13, color:'var(--text2)' }}>Get address, directions, comments, ratings & more</div>
          </div>
          <Link to="/login" className="btn-primary" style={{ fontSize:13, padding:'9px 18px' }}>Login Free →</Link>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:60 }}><div className="spinner" /></div>
      ) : displayed.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px 20px' }}>
          <div style={{ fontSize:56, marginBottom:16 }}>🍽️</div>
          <h3 style={{ fontWeight:700, marginBottom:8 }}>No langars found</h3>
          <p style={{ color:'var(--text2)', marginBottom:20 }}>Try increasing the distance or check back later.</p>
          <button onClick={geolocate} className="btn-primary">📍 Search Near Me</button>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:16 }}>
          {displayed.map(l => <LangarCard key={l.id} langar={l} isLoggedIn={isLoggedIn} />)}
        </div>
      )}
    </div>
  );
}
