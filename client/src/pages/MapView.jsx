import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import axios from 'axios';
import toast from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const makeIcon = (color) => L.divIcon({
  className: '',
  html: `<div style="width:30px;height:30px;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.35)"></div>`,
  iconSize:[30,30], iconAnchor:[15,30], popupAnchor:[0,-32],
});

const ICONS = {
  active:      makeIcon('#22C55E'),
  ending_soon: makeIcon('#F59E0B'),
  upcoming:    makeIcon('#6366F1'),
  closed:      makeIcon('#9CA3AF'),
};

function RecenterMap({ pos }) {
  const map = useMap();
  useEffect(() => { if (pos) map.setView(pos, 14); }, [pos, map]);
  return null;
}

const fmt12 = (t) => {
  if (!t) return '';
  const [h, m] = t.toString().slice(0,5).split(':');
  const hr = parseInt(h);
  return `${hr > 12 ? hr-12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
};

export default function MapView() {
  const [langars,    setLangars]    = useState([]);
  const [userPos,    setUserPos]    = useState(null);
  const [radius,     setRadius]     = useState(5);
  const [typeF,      setTypeF]      = useState('all');
  const [hungerMode, setHungerMode] = useState(false);
  const [loading,    setLoading]    = useState(false);

  const fetchLangars = async (lat, lng) => {
    setLoading(true);
    try {
      const url    = hungerMode ? '/api/langars/hunger-mode' : '/api/langars/nearby';
      const params = { lat, lng, ...(hungerMode ? {} : { radius, ...(typeF !== 'all' && { type: typeF }) }) };
      const { data } = await axios.get(url, { params });
      setLangars(data.langars || []);
    } catch { toast.error('Could not load langars'); }
    finally { setLoading(false); }
  };

  const geolocate = () => {
    if (!navigator.geolocation) return toast.error('Location not supported');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setUserPos([coords.latitude, coords.longitude]); fetchLangars(coords.latitude, coords.longitude); },
      () => toast.error('Could not get location')
    );
  };

  useEffect(() => { geolocate(); }, [radius, typeF, hungerMode]);

  const mapsDir = (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'calc(100vh - 60px)' }}>
      {/* Controls */}
      <div style={{ background:'#fff', padding:'10px 16px', display:'flex', gap:8, flexWrap:'wrap', alignItems:'center', borderBottom:'1px solid var(--border)', boxShadow:'0 2px 8px rgba(0,0,0,.04)' }}>
        <button onClick={geolocate} className="btn-primary" style={{ fontSize:13, padding:'8px 14px' }}>📍 My Location</button>
        <button onClick={() => setHungerMode(h => !h)} style={{
          background: hungerMode ? '#EF4444' : '#FF6B00', color:'#fff', border:'none', borderRadius:12, padding:'8px 14px', fontSize:13, fontWeight:700, cursor:'pointer',
        }}>{hungerMode ? '✕ Exit' : '🔥 Hunger Mode'}</button>
        <select value={radius} onChange={e => setRadius(+e.target.value)} style={{ padding:'8px 12px', borderRadius:10, border:'2px solid var(--border)', fontSize:13, background:'#fff' }}>
          {[2,5,10,20].map(d => <option key={d} value={d}>{d} km</option>)}
        </select>
        <select value={typeF} onChange={e => setTypeF(e.target.value)} style={{ padding:'8px 12px', borderRadius:10, border:'2px solid var(--border)', fontSize:13, background:'#fff' }}>
          <option value="all">All Types</option>
          <option value="daily">🔄 Daily</option>
          <option value="weekly">📆 Weekly</option>
          <option value="special">⭐ Special</option>
        </select>
        <span style={{ marginLeft:'auto', fontSize:12, color:'var(--text3)' }}>
          {loading ? '⏳' : `${langars.length} found`}
        </span>
        {/* Legend */}
        <div style={{ display:'flex', gap:10, fontSize:11, color:'var(--text3)', flexWrap:'wrap' }}>
          <span>🟢 Open</span><span>🟡 Ending</span><span>🔵 Soon</span>
        </div>
      </div>

      {hungerMode && (
        <div style={{ background:'linear-gradient(90deg,#EF4444,#FF6B00)', padding:'8px 16px', color:'#fff', fontSize:13, fontWeight:700, textAlign:'center' }}>
          🔥 Hunger Mode — {langars.length} active langars near you right now
        </div>
      )}

      <div style={{ flex:1, display:'flex', overflow:'hidden' }}>
        {/* Map */}
        <div style={{ flex:1 }}>
          <MapContainer center={userPos || [28.6139, 77.2090]} zoom={13} style={{ height:'100%', width:'100%' }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='© OpenStreetMap contributors'/>
            {userPos && <RecenterMap pos={userPos}/>}
            {userPos && (
              <Marker position={userPos} icon={L.divIcon({ className:'', html:`<div style="width:18px;height:18px;background:#3B82F6;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 8px rgba(59,130,246,.6)"></div>`, iconSize:[18,18], iconAnchor:[9,9] })}>
                <Popup><strong>📍 You are here</strong></Popup>
              </Marker>
            )}
            {langars.map(l => (
              <Marker key={l.id} position={[l.lat, l.lng]} icon={ICONS[l.live_status] || ICONS.upcoming}>
                <Popup maxWidth={240}>
                  <div style={{ fontFamily:'Poppins,sans-serif' }}>
                    <strong style={{ fontSize:14 }}>{l.title}</strong>
                    {l.org_verified && <span style={{ marginLeft:6, color:'#FF6B00', fontSize:11 }}>✔</span>}
                    <div style={{ fontSize:12, color:'#666', margin:'4px 0' }}>🕐 {fmt12(l.time_start)} – {fmt12(l.time_end)}</div>
                    {l.distance_km !== undefined && <div style={{ fontSize:12, color:'#FF6B00', fontWeight:600, marginBottom:8 }}>📏 {l.distance_km.toFixed(1)} km</div>}
                    <a href={mapsDir(l.lat, l.lng)} target="_blank" rel="noopener noreferrer"
                      style={{ display:'block', background:'#FF6B00', color:'#fff', textAlign:'center', padding:'7px', borderRadius:8, textDecoration:'none', fontSize:13, fontWeight:700, marginBottom:6 }}>
                      🗺️ Get Directions
                    </a>
                    <Link to={`/langar/${l.id}`} style={{ display:'block', background:'#1A1A2E', color:'#fff', textAlign:'center', padding:'6px', borderRadius:8, fontSize:12, fontWeight:700 }}>
                      View Details →
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Sidebar — hidden on mobile */}
        <div className="hide-mobile" style={{ width:290, overflowY:'auto', background:'#fff', borderLeft:'1px solid var(--border)', padding:12 }}>
          <h3 style={{ fontSize:14, fontWeight:700, marginBottom:10, color:'var(--text1)' }}>
            {hungerMode ? '🔥 Nearest Active' : `Langars (${langars.length})`}
          </h3>
          {langars.length === 0 && !loading && (
            <p style={{ color:'var(--text3)', fontSize:13 }}>No langars found. Click "My Location".</p>
          )}
          {langars.map(l => {
            const dotColor = { active:'#22C55E', ending_soon:'#F59E0B', upcoming:'#6366F1', closed:'#9CA3AF' }[l.live_status] || '#6366F1';
            return (
              <div key={l.id} className="card" style={{ marginBottom:10, padding:12 }}>
                <div style={{ display:'flex', justifyContent:'space-between', gap:6, marginBottom:4 }}>
                  <Link to={`/langar/${l.id}`} style={{ fontWeight:700, fontSize:13, color:'var(--text1)', flex:1 }}>{l.title}</Link>
                  <div style={{ width:10, height:10, borderRadius:'50%', background:dotColor, flexShrink:0, marginTop:3 }}/>
                </div>
                <div style={{ fontSize:12, color:'var(--text2)', marginBottom:6 }}>🕐 {fmt12(l.time_start)} – {fmt12(l.time_end)}</div>
                {l.distance_km !== undefined && <div style={{ fontSize:12, color:'var(--saffron)', fontWeight:600, marginBottom:6 }}>📏 {l.distance_km.toFixed(1)} km</div>}
                <a href={mapsDir(l.lat, l.lng)} target="_blank" rel="noopener noreferrer"
                  style={{ display:'block', background:'var(--cream)', borderRadius:8, padding:'6px', textAlign:'center', fontSize:12, fontWeight:700, color:'var(--saffron)', textDecoration:'none' }}>
                  🗺️ Directions
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
