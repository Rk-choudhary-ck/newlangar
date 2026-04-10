import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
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

function ClickPicker({ position, setPosition }) {
  useMapEvents({ click(e) { setPosition([e.latlng.lat, e.latlng.lng]); } });
  return position ? <Marker position={position} /> : null;
}

const dateOptions = Array.from({ length: 6 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() + i);
  const iso   = d.toISOString().slice(0,10);
  const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow'
    : d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' });
  return { iso, label };
});

const Field = ({ label, required, children }) => (
    <div style={{ marginBottom:18 }}>
      <label className="label">{label}{required && ' *'}</label>
      {children}
    </div>
  );

export default function AddLangar() {
  const navigate  = useNavigate();
  const fileRef   = useRef();
  const [loading,  setLoading]  = useState(false);
  const [position, setPosition] = useState(null);
  const [preview,  setPreview]  = useState(null);
  const [mapCenter, setMapCenter] = useState([28.6139, 77.2090]);

  const [form, setForm] = useState({
    title:'', description:'', address:'',
    langar_date: dateOptions[0].iso,
    time_start:'06:00', time_end:'14:00',
    organizer_name:'', contact_phone:'',
    langar_type:'special',
  });
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => { setMapCenter([coords.latitude, coords.longitude]); setPosition([coords.latitude, coords.longitude]); },
      () => {}
    );
  }, []);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) return toast.error('Photo must be under 8 MB');
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!position) return toast.error('Please pick the langar location on the map');
    if (!form.title.trim()) return toast.error('Title is required');

    const fd = new FormData();
    Object.entries(form).forEach(([k,v]) => fd.append(k, v));
    fd.append('lat', position[0]);
    fd.append('lng', position[1]);
    if (fileRef.current?.files[0]) fd.append('photo', fileRef.current.files[0]);

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post('/api/langars', fd, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message);
      navigate('/my-langars');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit');
    } finally { setLoading(false); }
  };

  

  return (
    <div style={{ maxWidth:700, margin:'0 auto', padding:'24px 16px' }}>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:'clamp(20px,4vw,28px)', fontWeight:800, marginBottom:4 }}>➕ Add a Langar</h1>
        <p style={{ color:'var(--text2)', fontSize:14 }}>Share free food with your community. 🙏</p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Basic info */}
        <div className="card" style={{ padding:'clamp(20px,4vw,28px)', marginBottom:16 }}>
          <h2 style={{ fontSize:16, fontWeight:700, marginBottom:16 }}>📋 Basic Info</h2>

          <Field label="Langar Title" required>
            <input className="input" placeholder="e.g. Gurudwara Singh Sabha Langar" value={form.title} onChange={set('title')} required />
          </Field>

          <Field label="Description">
            <textarea className="input" placeholder="What food is served? Any special notes..." rows={3} value={form.description} onChange={set('description')} style={{ resize:'vertical' }} />
          </Field>

          <Field label="Type">
            <div style={{ display:'flex', gap:8 }}>
              {[['special','⭐ Special'],['daily','🔄 Daily'],['weekly','📆 Weekly']].map(([val,label]) => (
                <button key={val} type="button" onClick={() => setForm(p => ({ ...p, langar_type:val }))} style={{
                  flex:1, padding:'10px 4px', borderRadius:12, fontSize:13, fontWeight:700, cursor:'pointer',
                  border:`2px solid ${form.langar_type===val ? 'var(--saffron)' : 'var(--border)'}`,
                  background: form.langar_type===val ? '#FFF3E8' : '#fff',
                  color: form.langar_type===val ? 'var(--saffron)' : 'var(--text2)',
                }}>{label}</button>
              ))}
            </div>
          </Field>

          <Field label="Organiser / Gurudwara Name">
            <input className="input" placeholder="Optional" value={form.organizer_name} onChange={set('organizer_name')} />
          </Field>

          <Field label="Contact Phone">
            <input className="input" type="tel" placeholder="+91 98765 43210" value={form.contact_phone} onChange={set('contact_phone')} />
          </Field>
        </div>

        {/* Date & Time */}
        <div className="card" style={{ padding:'clamp(20px,4vw,28px)', marginBottom:16 }}>
          <h2 style={{ fontSize:16, fontWeight:700, marginBottom:16 }}>📅 Date & Time</h2>

          <Field label="Date" required>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {dateOptions.map(({ iso, label }) => (
                <button key={iso} type="button" onClick={() => setForm(p => ({ ...p, langar_date:iso }))} style={{
                  padding:'9px 16px', borderRadius:10, fontSize:13, fontWeight:600, cursor:'pointer',
                  border:`2px solid ${form.langar_date===iso ? 'var(--saffron)' : 'var(--border)'}`,
                  background: form.langar_date===iso ? '#FFF3E8' : '#fff',
                  color: form.langar_date===iso ? 'var(--saffron)' : 'var(--text2)',
                }}>{label}</button>
              ))}
            </div>
          </Field>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <Field label="Start Time" required>
              <input className="input" type="time" value={form.time_start} onChange={set('time_start')} required />
            </Field>
            <Field label="End Time" required>
              <input className="input" type="time" value={form.time_end} onChange={set('time_end')} required />
            </Field>
          </div>
        </div>

        {/* Location */}
        <div className="card" style={{ padding:'clamp(20px,4vw,28px)', marginBottom:16 }}>
          <h2 style={{ fontSize:16, fontWeight:700, marginBottom:8 }}>📍 Location</h2>
          <p style={{ fontSize:13, color:'var(--text2)', marginBottom:14 }}>Tap on the map to pin the exact location</p>

          <Field label="Address Description" required>
            <input className="input" placeholder="e.g. Near Main Gate, Sector 17, Chandigarh" value={form.address} onChange={set('address')} required />
          </Field>

          <div style={{ height:280, borderRadius:14, overflow:'hidden', marginBottom:10 }}>
            <MapContainer center={mapCenter} zoom={15} style={{ height:'100%', width:'100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='© OpenStreetMap contributors' />
              <ClickPicker position={position} setPosition={setPosition} />
            </MapContainer>
          </div>

          {position ? (
            <div style={{ padding:'10px 14px', background:'#D1FAE5', borderRadius:10, fontSize:13, color:'#065F46', fontWeight:600 }}>
              ✅ Location pinned: {position[0].toFixed(5)}, {position[1].toFixed(5)}
            </div>
          ) : (
            <div style={{ padding:'10px 14px', background:'#FEF3C7', borderRadius:10, fontSize:13, color:'#92400E' }}>
              ⚠️ Tap the map to pin the exact langar location
            </div>
          )}
        </div>

        {/* Photo */}
        <div className="card" style={{ padding:'clamp(20px,4vw,28px)', marginBottom:24 }}>
          <h2 style={{ fontSize:16, fontWeight:700, marginBottom:8 }}>📸 Photo</h2>
          <p style={{ fontSize:13, color:'var(--text2)', marginBottom:14 }}>A real photo builds trust. Recommended.</p>

          <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handlePhoto} style={{ display:'none' }} id="photo-input" />

          {preview ? (
            <div style={{ position:'relative', borderRadius:14, overflow:'hidden', marginBottom:10 }}>
              <img src={preview} alt="" style={{ width:'100%', height:180, objectFit:'cover' }} />
              <button type="button" onClick={() => { setPreview(null); fileRef.current.value=''; }}
                style={{ position:'absolute', top:10, right:10, background:'rgba(0,0,0,.6)', color:'#fff', border:'none', borderRadius:'50%', width:32, height:32, fontSize:16, cursor:'pointer' }}>✕</button>
            </div>
          ) : (
            <label htmlFor="photo-input" style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:'32px 20px', border:'2px dashed var(--border)', borderRadius:14, cursor:'pointer', gap:8 }}>
              <span style={{ fontSize:40 }}>📷</span>
              <span style={{ fontWeight:600, color:'var(--text2)' }}>Tap to upload photo</span>
              <span style={{ fontSize:12, color:'var(--text3)' }}>JPG, PNG, WebP up to 8 MB</span>
            </label>
          )}
        </div>

        <button type="submit" className="btn-primary" disabled={loading} style={{ width:'100%', padding:16, fontSize:16 }}>
          {loading ? '⏳ Submitting...' : '🙏 Submit Langar'}
        </button>

        <p style={{ textAlign:'center', marginTop:12, fontSize:13, color:'var(--text3)' }}>
          Verified orgs and trusted users get instant approval. Others go to admin review.
        </p>
      </form>
    </div>
  );
}
