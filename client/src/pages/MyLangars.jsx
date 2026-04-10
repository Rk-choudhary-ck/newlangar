import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const fmt12 = (t) => {
  if (!t) return '';
  const [h, m] = t.toString().slice(0,5).split(':');
  const hr = parseInt(h);
  return `${hr > 12 ? hr-12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
};

const STATUS = {
  approved: { label:'✅ Active',   bg:'#D1FAE5', color:'#065F46' },
  pending:  { label:'⏳ Pending',  bg:'#FEF3C7', color:'#92400E' },
  rejected: { label:'❌ Rejected', bg:'#FEE2E2', color:'#991B1B' },
};

const LIVE = {
  active:      { label:'🟢 Open',         color:'#065F46' },
  ending_soon: { label:'🟡 Ending Soon',  color:'#92400E' },
  upcoming:    { label:'🔵 Upcoming',     color:'#5B21B6' },
  closed:      { label:'⚫ Closed',       color:'#6B7280' },
};

function LangarRow({ langar }) {
  const s = STATUS[langar.status] || STATUS.pending;
  const l = LIVE[langar.live_status] || LIVE.upcoming;
  return (
    <div className="card" style={{ padding:'16px 20px', display:'flex', gap:16, alignItems:'center', flexWrap:'wrap' }}>
      {langar.photo_url && (
        <img src={langar.photo_url} alt="" style={{ width:64, height:64, borderRadius:12, objectFit:'cover', flexShrink:0 }} />
      )}
      {!langar.photo_url && (
        <div style={{ width:64, height:64, borderRadius:12, background:'#FFF3E8', display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, flexShrink:0 }}>🍽️</div>
      )}
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap', marginBottom:4 }}>
          <Link to={`/langar/${langar.id}`} style={{ fontSize:15, fontWeight:700, color:'var(--text1)' }}>{langar.title}</Link>
          <span style={{ ...s, padding:'2px 10px', borderRadius:20, fontSize:11, fontWeight:700 }}>{s.label}</span>
        </div>
        <div style={{ fontSize:13, color:'var(--text2)', marginBottom:4 }}>
          📅 {new Date(langar.langar_date).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })} &nbsp;·&nbsp;
          🕐 {fmt12(langar.time_start)} – {fmt12(langar.time_end)}
        </div>
        <div style={{ display:'flex', gap:14, fontSize:12, color:'var(--text3)', flexWrap:'wrap' }}>
          {langar.status === 'approved' && <span style={{ color:l.color, fontWeight:600 }}>{l.label}</span>}
          <span>👍 {langar.like_count || 0}</span>
          {langar.avg_rating > 0 && <span>⭐ {parseFloat(langar.avg_rating).toFixed(1)}</span>}
          <span>✅ {langar.confirm_count || 0} confirms</span>
          {langar.report_count > 0 && <span style={{ color:'#EF4444' }}>🚩 {langar.report_count} reports</span>}
        </div>
      </div>
      <Link to={`/langar/${langar.id}`} style={{ fontSize:13, color:'var(--saffron)', fontWeight:700, whiteSpace:'nowrap' }}>View →</Link>
    </div>
  );
}

export default function MyLangars() {
  const [langars, setLangars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('all');
  const token = localStorage.getItem('token');

  useEffect(() => {
    axios.get('/api/langars/my', { headers: { Authorization: `Bearer ${token}` } })
      .then(r  => setLangars(r.data.langars))
      .catch(() => toast.error('Failed to load your langars'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = tab === 'all' ? langars : langars.filter(l => l.status === tab);

  return (
    <div style={{ maxWidth:800, margin:'0 auto', padding:'24px 16px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:'clamp(20px,4vw,28px)', fontWeight:800, marginBottom:2 }}>📋 My Langars</h1>
          <p style={{ color:'var(--text2)', fontSize:14 }}>{langars.length} total</p>
        </div>
        <Link to="/add" className="btn-primary" style={{ fontSize:14, padding:'10px 20px' }}>+ Add New</Link>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:24 }}>
        {[
          ['approved', '✅ Active',   langars.filter(l=>l.status==='approved').length, '#D1FAE5', '#065F46'],
          ['pending',  '⏳ Pending',  langars.filter(l=>l.status==='pending').length,  '#FEF3C7', '#92400E'],
          ['rejected', '❌ Rejected', langars.filter(l=>l.status==='rejected').length, '#FEE2E2', '#991B1B'],
        ].map(([key, label, count, bg, color]) => (
          <button key={key} onClick={() => setTab(tab === key ? 'all' : key)} style={{
            padding:'14px 8px', borderRadius:14, border:`2px solid ${tab===key ? color : 'var(--border)'}`,
            background: tab===key ? bg : '#fff', cursor:'pointer', textAlign:'center', transition:'all .15s',
          }}>
            <div style={{ fontSize:22, fontWeight:800, color }}>{count}</div>
            <div style={{ fontSize:11, color, fontWeight:700 }}>{label}</div>
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:60 }}><div className="spinner"/></div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px 20px' }}>
          <div style={{ fontSize:56, marginBottom:16 }}>🍽️</div>
          <h3 style={{ fontWeight:700, marginBottom:8 }}>No langars yet</h3>
          <p style={{ color:'var(--text2)', marginBottom:20 }}>Share a langar with your community</p>
          <Link to="/add" className="btn-primary">+ Add Your First Langar</Link>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {filtered.map(l => <LangarRow key={l.id} langar={l} />)}
        </div>
      )}
    </div>
  );
}
