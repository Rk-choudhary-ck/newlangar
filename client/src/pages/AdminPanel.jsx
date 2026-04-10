import { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = '/api/admin';

export default function AdminPanel() {
  const [token,  setToken]  = useState(localStorage.getItem('admin_token') || '');
  const [authed, setAuthed] = useState(!!localStorage.getItem('admin_token'));
  const [creds,  setCreds]  = useState({ username:'', password:'' });
  const [tab,    setTab]    = useState('stats');
  const [stats,  setStats]  = useState(null);
  const [users,  setUsers]  = useState([]);
  const [langars,setLangars]= useState([]);
  const [reports,setReports]= useState([]);
  const [loading,setLoading]= useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  const login = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(`${API}/login`, creds);
      localStorage.setItem('admin_token', data.token);
      setToken(data.token);
      setAuthed(true);
      toast.success('Admin logged in');
    } catch { toast.error('Invalid credentials'); }
  };

  const fetchData = async () => {
    if (!authed) return;
    setLoading(true);
    try {
      const [sRes, uRes, lRes, rRes] = await Promise.all([
        axios.get(`${API}/stats`,           { headers }),
        axios.get(`${API}/users`,           { headers }),
        axios.get(`${API}/langars/pending`, { headers }),
        axios.get(`${API}/reports`,         { headers }),
      ]);
      setStats(sRes.data);
      setUsers(uRes.data.users);
      setLangars(lRes.data.langars);
      setReports(rRes.data.reports);
    } catch (e) {
      if (e.response?.status === 401) { localStorage.removeItem('admin_token'); setAuthed(false); }
      toast.error('Failed to load data');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [authed]);

  const userAction = async (id, action) => {
    try {
      await axios.post(`${API}/users/${id}/action`, { action }, { headers });
      toast.success(`Action: ${action} applied`);
      fetchData();
    } catch { toast.error('Action failed'); }
  };

  const langarAction = async (id, action) => {
    try {
      await axios.post(`${API}/langars/${id}/${action}`, {}, { headers });
      toast.success(`Langar ${action}d`);
      fetchData();
    } catch { toast.error('Action failed'); }
  };

  const resolveReport = async (id) => {
    try {
      await axios.post(`${API}/reports/${id}/resolve`, {}, { headers });
      toast.success('Report resolved');
      fetchData();
    } catch { toast.error('Failed'); }
  };

  if (!authed) {
    return (
      <div style={{ maxWidth:400, margin:'80px auto', padding:'0 20px' }}>
        <div className="card" style={{ padding:32 }}>
          <h1 style={{ fontSize:22, fontWeight:800, marginBottom:24, textAlign:'center' }}>🔐 Admin Login</h1>
          <form onSubmit={login}>
            <input value={creds.username} onChange={e => setCreds(c => ({ ...c, username: e.target.value }))}
              placeholder="Username" required
              style={{ width:'100%', background:'#1A1A2E', border:'1px solid #2A2A45', borderRadius:10,
                color:'#fff', padding:12, fontSize:14, marginBottom:12, boxSizing:'border-box' }}/>
            <input type="password" value={creds.password} onChange={e => setCreds(c => ({ ...c, password: e.target.value }))}
              placeholder="Password" required
              style={{ width:'100%', background:'#1A1A2E', border:'1px solid #2A2A45', borderRadius:10,
                color:'#fff', padding:12, fontSize:14, marginBottom:20, boxSizing:'border-box' }}/>
            <button type="submit" className="btn-primary" style={{ width:'100%', padding:14, fontSize:16 }}>
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  const TABS = ['stats','users','langars','reports'];
  const tabStyle = (t) => ({
    padding:'10px 20px', fontSize:14, fontWeight:600, cursor:'pointer', border:'none',
    background: tab === t ? '#FF6B00' : '#1E1E38', color: tab === t ? '#fff' : 'var(--text2)',
    borderRadius:8,
  });

  const STATUS_COLOR = { active:'#22C55E', warned:'#F59E0B', temp_banned:'#EF4444', banned:'#6B7280' };

  return (
    <div style={{ maxWidth:1100, margin:'0 auto', padding:'30px 20px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <h1 style={{ fontSize:24, fontWeight:800 }}>🛠️ Admin Panel</h1>
        <button onClick={() => { localStorage.removeItem('admin_token'); setAuthed(false); setToken(''); }}
          style={{ background:'#1E1E38', border:'none', color:'#EF4444', padding:'8px 16px', borderRadius:8, cursor:'pointer', fontSize:14 }}>
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:8, marginBottom:24, flexWrap:'wrap' }}>
        {TABS.map(t => <button key={t} style={tabStyle(t)} onClick={() => setTab(t)}>{t.charAt(0).toUpperCase()+t.slice(1)}</button>)}
        <button onClick={fetchData} style={{ ...tabStyle(''), marginLeft:'auto', background:'#1E1E38', color:'#9090C0' }}>🔄 Refresh</button>
      </div>

      {loading && <p style={{ color:'var(--text2)' }}>Loading...</p>}

      {/* STATS */}
      {tab === 'stats' && stats && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:16 }}>
          {[
            ['👥 Total Users',        stats.total_users],
            ['✅ Approved Langars',    stats.approved_langars],
            ['⏳ Pending Langars',     stats.pending_langars],
            ['🚩 Open Reports',        stats.open_reports, '#EF4444'],
            ['🤝 Volunteers',          stats.volunteers],
          ].map(([label, val, color]) => (
            <div key={label} className="card" style={{ padding:20, textAlign:'center' }}>
              <div style={{ fontSize:32, fontWeight:800, color: color || '#FF6B00' }}>{val ?? '-'}</div>
              <div style={{ fontSize:13, color:'var(--text2)', marginTop:4 }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div>
          <h2 style={{ fontSize:18, fontWeight:700, marginBottom:16 }}>Users ({users.length})</h2>
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <thead>
                <tr style={{ borderBottom:'1px solid #2A2A45' }}>
                  {['Name','Contact','Status','Trust','Strikes','Org?','Actions'].map(h => (
                    <th key={h} style={{ padding:'8px 12px', textAlign:'left', color:'var(--text2)', fontWeight:600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom:'1px solid #1E1E38' }}>
                    <td style={{ padding:'10px 12px', color:'var(--text1)', fontWeight:600 }}>{u.name}</td>
                    <td style={{ padding:'10px 12px', color:'var(--text2)' }}>{u.email || u.phone}</td>
                    <td style={{ padding:'10px 12px' }}>
                      <span style={{ color:STATUS_COLOR[u.account_status] || '#22C55E', fontWeight:700, fontSize:12 }}>
                        {u.account_status}
                      </span>
                    </td>
                    <td style={{ padding:'10px 12px', color:'#FF6B00', fontWeight:700 }}>{u.trust_score}</td>
                    <td style={{ padding:'10px 12px', color:'#EF4444', fontWeight:700 }}>{u.fake_strike}</td>
                    <td style={{ padding:'10px 12px', color: u.org_verified ? '#22C55E' : 'var(--text3)' }}>
                      {u.org_verified ? '✔ Yes' : 'No'}
                    </td>
                    <td style={{ padding:'10px 12px' }}>
                      <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
                        {['warn','temp_ban','ban','unban','verify_org'].map(a => (
                          <button key={a} onClick={() => userAction(u.id, a)}
                            style={{ fontSize:10, padding:'3px 7px', borderRadius:4, border:'none', cursor:'pointer',
                              background: a === 'ban' ? '#EF4444' : a === 'unban' ? '#22C55E' : a === 'verify_org' ? '#FF6B00' : '#1E1E38',
                              color:'#fff', fontWeight:600 }}>
                            {a.replace('_',' ')}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* LANGARS */}
      {tab === 'langars' && (
        <div>
          <h2 style={{ fontSize:18, fontWeight:700, marginBottom:16 }}>Pending Langars ({langars.length})</h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:16 }}>
            {langars.map(l => (
              <div key={l.id} className="card" style={{ padding:16 }}>
                <div style={{ fontWeight:700, fontSize:14, marginBottom:4 }}>{l.title}</div>
                <div style={{ fontSize:12, color:'var(--text2)', marginBottom:2 }}>📍 {l.address}</div>
                <div style={{ fontSize:12, color:'var(--text2)', marginBottom:2 }}>📅 {l.langar_date?.toString().slice(0,10)}</div>
                <div style={{ fontSize:12, color:'var(--text2)', marginBottom:8 }}>Posted by: {l.posted_by} (trust: {l.trust_score})</div>
                {l.photo_url && <img src={l.photo_url} alt="" style={{ width:'100%', height:100, objectFit:'cover', borderRadius:8, marginBottom:8 }}/>}
                <div style={{ display:'flex', gap:8 }}>
                  <button onClick={() => langarAction(l.id, 'approve')}
                    style={{ flex:1, padding:'8px', background:'#22C55E', color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontWeight:700, fontSize:13 }}>
                    ✅ Approve
                  </button>
                  <button onClick={() => langarAction(l.id, 'reject')}
                    style={{ flex:1, padding:'8px', background:'#EF4444', color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontWeight:700, fontSize:13 }}>
                    ❌ Reject
                  </button>
                </div>
              </div>
            ))}
            {!loading && langars.length === 0 && <p style={{ color:'var(--text3)' }}>No pending langars!</p>}
          </div>
        </div>
      )}

      {/* REPORTS */}
      {tab === 'reports' && (
        <div>
          <h2 style={{ fontSize:18, fontWeight:700, marginBottom:16 }}>Flagged Reports ({reports.length})</h2>
          {reports.map(r => (
            <div key={r.id} className="card" style={{ padding:16, marginBottom:12, borderLeft:'3px solid #EF4444' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8 }}>
                <div>
                  <span style={{ fontWeight:700, color:'#EF4444', fontSize:13 }}>{r.entity_type.toUpperCase()}</span>
                  <span style={{ fontSize:12, color:'var(--text2)', marginLeft:8 }}>ID: {r.entity_id.slice(0,8)}...</span>
                  <span style={{ fontSize:12, color:'var(--text3)', marginLeft:8 }}>by {r.reporter_name}</span>
                </div>
                <button onClick={() => resolveReport(r.id)}
                  style={{ padding:'6px 14px', background:'#22C55E', color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontSize:13, fontWeight:600 }}>
                  ✅ Resolve
                </button>
              </div>
              {r.reason && <p style={{ fontSize:13, color:'var(--text2)', marginTop:6 }}>{r.reason}</p>}
              <div style={{ fontSize:11, color:'var(--text3)', marginTop:4 }}>
                {new Date(r.created_at).toLocaleString('en-IN')}
              </div>
            </div>
          ))}
          {!loading && reports.length === 0 && <p style={{ color:'var(--text3)' }}>No open reports! 🎉</p>}
        </div>
      )}
    </div>
  );
}
