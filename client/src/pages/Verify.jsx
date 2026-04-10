import { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const fmt12 = (t) => {
  if (!t) return '';
  const [h, m] = t.toString().slice(0,5).split(':');
  const hr = parseInt(h);
  return `${hr > 12 ? hr-12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
};

export default function Verify() {
  const [langars, setLangars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [voting,  setVoting]  = useState({});
  const token = localStorage.getItem('token');

  const load = () => {
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => fetchLangars(coords.latitude, coords.longitude),
        () => fetchLangars(null, null)
      );
    } else fetchLangars(null, null);
  };

  const fetchLangars = async (lat, lng) => {
    try {
      const params = lat ? { lat, lng } : {};
      const { data } = await axios.get('/api/langars/pending', {
        params,
        headers: { Authorization: `Bearer ${token}` },
      });
      setLangars(data.langars);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const vote = async (id, verdict) => {
    setVoting(v => ({ ...v, [id]: verdict }));
    try {
      await axios.post(`/api/langars/${id}/verify`, { verdict }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success(verdict === 'confirm' ? '✅ Confirmed! +1 trust' : '🚩 Reported');
      setLangars(prev => prev.map(l => l.id === id ? { ...l, my_verdict: verdict } : l));
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed');
      setVoting(v => ({ ...v, [id]: null }));
    }
  };

  const unvoted = langars.filter(l => !l.my_verdict);
  const voted   = langars.filter(l =>  l.my_verdict);

  return (
    <div style={{ maxWidth:800, margin:'0 auto', padding:'24px 16px' }}>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:'clamp(20px,4vw,28px)', fontWeight:800, marginBottom:4 }}>✅ Verify Langars</h1>
        <p style={{ color:'var(--text2)', fontSize:14 }}>Help the community by confirming or reporting pending langars. You earn +trust for each vote.</p>
      </div>

      {/* Info box */}
      <div style={{ background:'linear-gradient(135deg,#FFF3E8,#FFE8CC)', border:'1px solid rgba(255,107,0,.2)', borderRadius:14, padding:'16px 20px', marginBottom:24, display:'flex', gap:14, alignItems:'flex-start' }}>
        <span style={{ fontSize:24 }}>💡</span>
        <div style={{ fontSize:14, color:'var(--text2)', lineHeight:1.7 }}>
          <strong>How verification works:</strong> Verified org members and high-trust users have more weight. After enough reports, a fake langar is automatically removed and the poster is penalized.
          <strong style={{ color:'var(--saffron)' }}> Voting earns you +1 trust score.</strong>
        </div>
      </div>

      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:60 }}><div className="spinner"/></div>
      ) : langars.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px 20px' }}>
          <div style={{ fontSize:56, marginBottom:16 }}>🎉</div>
          <h3 style={{ fontWeight:700, marginBottom:8 }}>All caught up!</h3>
          <p style={{ color:'var(--text2)' }}>No pending langars to verify right now. Check back later.</p>
          <button onClick={load} className="btn-primary" style={{ marginTop:20 }}>🔄 Refresh</button>
        </div>
      ) : (
        <>
          {unvoted.length > 0 && (
            <div style={{ marginBottom:32 }}>
              <h2 style={{ fontSize:18, fontWeight:700, marginBottom:16 }}>
                Needs Your Vote ({unvoted.length})
              </h2>
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {unvoted.map(l => (
                  <div key={l.id} className="card" style={{ overflow:'hidden' }}>
                    {l.photo_url && (
                      <img src={l.photo_url} alt="" style={{ width:'100%', height:160, objectFit:'cover' }} />
                    )}
                    <div style={{ padding:'16px 20px' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8, marginBottom:10 }}>
                        <h3 style={{ fontSize:16, fontWeight:700, flex:1 }}>{l.title}</h3>
                        {l.trust_score && (
                          <span style={{ fontSize:11, background:'#EDE9FE', color:'#5B21B6', borderRadius:20, padding:'3px 10px', fontWeight:700, whiteSpace:'nowrap' }}>
                            Trust: {l.trust_score}
                          </span>
                        )}
                      </div>

                      <div style={{ display:'flex', gap:14, fontSize:13, color:'var(--text2)', marginBottom:8, flexWrap:'wrap' }}>
                        <span>📅 {new Date(l.langar_date).toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' })}</span>
                        <span>🕐 {fmt12(l.time_start)} – {fmt12(l.time_end)}</span>
                        {l.distance_km !== undefined && <span style={{ color:'var(--saffron)', fontWeight:600 }}>📏 {l.distance_km.toFixed(1)} km</span>}
                      </div>

                      <p style={{ fontSize:13, color:'var(--text2)', marginBottom:12 }}>📍 {l.address}</p>

                      <div style={{ display:'flex', gap:10, marginBottom:14 }}>
                        <div style={{ flex:1, padding:'8px 12px', background:'#F0FFF4', borderRadius:10, fontSize:12, color:'#065F46', fontWeight:700, textAlign:'center' }}>
                          ✅ {l.confirm_count || 0} confirms
                        </div>
                        <div style={{ flex:1, padding:'8px 12px', background:'#FEF2F2', borderRadius:10, fontSize:12, color:'#991B1B', fontWeight:700, textAlign:'center' }}>
                          🚩 {l.report_count || 0} reports
                        </div>
                        {l.org_verified && (
                          <div style={{ padding:'8px 12px', background:'#FFF3E8', borderRadius:10, fontSize:12, color:'var(--saffron)', fontWeight:700 }}>
                            ✔ Org
                          </div>
                        )}
                      </div>

                      <div style={{ display:'flex', gap:10 }}>
                        <button
                          onClick={() => vote(l.id, 'confirm')}
                          disabled={!!voting[l.id]}
                          style={{ flex:1, padding:'12px', borderRadius:12, fontSize:14, fontWeight:700, cursor:'pointer', border:'2px solid #6EE7B7', background:'#D1FAE5', color:'#065F46', transition:'all .15s' }}
                          onMouseEnter={e => { e.target.style.background='#059669'; e.target.style.color='#fff'; }}
                          onMouseLeave={e => { e.target.style.background='#D1FAE5'; e.target.style.color='#065F46'; }}
                        >
                          {voting[l.id] === 'confirm' ? '⏳ Confirming...' : '✅ Real Langar'}
                        </button>
                        <button
                          onClick={() => vote(l.id, 'report')}
                          disabled={!!voting[l.id]}
                          style={{ flex:1, padding:'12px', borderRadius:12, fontSize:14, fontWeight:700, cursor:'pointer', border:'2px solid #FCA5A5', background:'#FEE2E2', color:'#991B1B', transition:'all .15s' }}
                          onMouseEnter={e => { e.target.style.background='#DC2626'; e.target.style.color='#fff'; }}
                          onMouseLeave={e => { e.target.style.background='#FEE2E2'; e.target.style.color='#991B1B'; }}
                        >
                          {voting[l.id] === 'report' ? '⏳ Reporting...' : '🚩 Report Fake'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {voted.length > 0 && (
            <div>
              <h2 style={{ fontSize:16, fontWeight:700, marginBottom:12, color:'var(--text3)' }}>
                Already Voted ({voted.length})
              </h2>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {voted.map(l => (
                  <div key={l.id} className="card" style={{ padding:'14px 18px', display:'flex', justifyContent:'space-between', alignItems:'center', gap:12, opacity:.7 }}>
                    <div>
                      <div style={{ fontWeight:700, fontSize:14 }}>{l.title}</div>
                      <div style={{ fontSize:12, color:'var(--text3)' }}>📍 {l.address}</div>
                    </div>
                    <span style={{
                      padding:'4px 14px', borderRadius:20, fontSize:12, fontWeight:700, whiteSpace:'nowrap',
                      background: l.my_verdict === 'confirm' ? '#D1FAE5' : '#FEE2E2',
                      color: l.my_verdict === 'confirm' ? '#065F46' : '#991B1B',
                    }}>
                      {l.my_verdict === 'confirm' ? '✅ Confirmed' : '🚩 Reported'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
