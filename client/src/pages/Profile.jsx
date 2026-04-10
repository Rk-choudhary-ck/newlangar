import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, lang, changeLang, logout, notifCount, setNotifCount } = useAuth();
  const [notifs,  setNotifs]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('notifs');
  const token = localStorage.getItem('token');

  useEffect(() => {
    axios.get('/api/community/notifications', { headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => {
        setNotifs(data.notifications);
        setNotifCount(data.notifications.filter(n => !n.is_read).length);
      })
      .finally(() => setLoading(false));
  }, []);

  const markAllRead = async () => {
    await axios.post('/api/community/notifications/read-all', {}, { headers: { Authorization: `Bearer ${token}` } });
    setNotifs(n => n.map(x => ({ ...x, is_read: 1 })));
    setNotifCount(0);
    toast.success('All read');
  };

  const trustColor = !user ? '#9B9BB0' : user.trust_score >= 75 ? '#059669' : user.trust_score >= 40 ? '#D97706' : '#DC2626';
  const statusInfo = {
    active:     { label:'Active',      color:'#059669', bg:'#D1FAE5', icon:'✅' },
    warned:     { label:'Warned',      color:'#D97706', bg:'#FEF3C7', icon:'⚠️' },
    temp_banned:{ label:'Temp Banned', color:'#DC2626', bg:'#FEE2E2', icon:'⛔' },
    banned:     { label:'Banned',      color:'#991B1B', bg:'#FEE2E2', icon:'❌' },
  };
  const si = statusInfo[user?.account_status] || statusInfo.active;

  return (
    <div style={{ maxWidth:700, margin:'0 auto', padding:'24px 16px' }}>
      {/* Profile header */}
      <div className="card" style={{ padding:'clamp(20px,4vw,32px)', marginBottom:20 }}>
        <div style={{ display:'flex', gap:20, alignItems:'center', flexWrap:'wrap', marginBottom:24 }}>
          <div style={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg,#FF6B00,#CC5500)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:30, fontWeight:800, color:'#fff', flexShrink:0 }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div style={{ flex:1 }}>
            <h1 style={{ fontSize:22, fontWeight:800, marginBottom:4 }}>
              {user?.name}
              {user?.org_verified && <span style={{ marginLeft:8, background:'var(--saffron)', color:'#fff', borderRadius:20, padding:'2px 10px', fontSize:12, fontWeight:800 }}>✔ Verified</span>}
              {user?.is_volunteer && <span style={{ marginLeft:6, background:'#7C3AED', color:'#fff', borderRadius:20, padding:'2px 10px', fontSize:12 }}>🤝</span>}
            </h1>
            <div style={{ fontSize:14, color:'var(--text2)' }}>{user?.email || (user?.phone ? `+91 ${user.phone}` : '')}</div>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
          {/* Trust Score */}
          <div style={{ background:'var(--cream)', borderRadius:14, padding:16, textAlign:'center' }}>
            <div style={{ fontSize:28, fontWeight:800, color:trustColor }}>{user?.trust_score ?? 50}</div>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:6 }}>TRUST SCORE</div>
            <div style={{ height:4, background:'var(--border)', borderRadius:2 }}>
              <div style={{ height:'100%', width:`${user?.trust_score ?? 50}%`, background:trustColor, borderRadius:2 }}/>
            </div>
          </div>
          {/* Status */}
          <div style={{ background:si.bg, borderRadius:14, padding:16, textAlign:'center' }}>
            <div style={{ fontSize:28 }}>{si.icon}</div>
            <div style={{ fontSize:12, color:si.color, fontWeight:700, marginTop:4 }}>{si.label}</div>
          </div>
          {/* Strikes */}
          <div style={{ background:'var(--cream)', borderRadius:14, padding:16, textAlign:'center' }}>
            <div style={{ fontSize:28, fontWeight:800, color: (user?.fake_strike||0) > 0 ? '#DC2626' : 'var(--text1)' }}>
              {user?.fake_strike ?? 0}<span style={{ fontSize:16, color:'var(--text3)' }}>/3</span>
            </div>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600 }}>STRIKES</div>
          </div>
        </div>
      </div>

      {/* Language */}
      <div className="card" style={{ padding:20, marginBottom:20 }}>
        <h3 style={{ fontSize:16, fontWeight:700, marginBottom:4 }}>🌐 Translate Page</h3>
        <p style={{ fontSize:12, color:'var(--text3)', marginBottom:12 }}>Powered by Google Translate</p>
        <div style={{ display:'flex', gap:8 }}>
          {[['en','English'],['hi','हिंदी'],['pa','ਪੰਜਾਬੀ']].map(([l, label]) => (
            <button key={l} onClick={() => changeLang(l)} style={{
              flex:1, padding:'10px 6px', borderRadius:12, fontSize:13, fontWeight:700, cursor:'pointer',
              background: lang === l ? 'var(--saffron)' : 'var(--cream)',
              color: lang === l ? '#fff' : 'var(--text2)',
              border: `2px solid ${lang === l ? 'var(--saffron)' : 'var(--border)'}`,
            }}>{label}</button>
          ))}
        </div>
        <p style={{ fontSize:11, color:'var(--text3)', marginTop:8 }}>
          Selecting a language translates the entire page automatically.
        </p>
      </div>

      {/* Quick actions */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:10, marginBottom:20 }}>
        {[
          ['/langars',    '🍽️', 'Find Langar'],
          ['/add',        '➕', 'Add Langar'],
          ['/my-langars', '📋', 'My Langars'],
          ['/verify',     '✅', 'Verify'],
          ['/volunteer',  '🤝', 'Volunteer'],
          ['/donate',     '💛', 'Donate'],
        ].map(([to, icon, label]) => (
          <Link key={to} to={to} className="card" style={{
            padding:'16px 10px', textAlign:'center', display:'flex', flexDirection:'column',
            alignItems:'center', gap:6, color:'var(--text1)', fontWeight:600, fontSize:13,
          }}>
            <span style={{ fontSize:24 }}>{icon}</span>
            {label}
          </Link>
        ))}
      </div>

      {/* Notifications */}
      <div className="card" style={{ padding:'clamp(20px,4vw,28px)', marginBottom:16 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
          <h3 style={{ fontSize:16, fontWeight:700 }}>
            🔔 Notifications
            {notifCount > 0 && <span style={{ marginLeft:8, background:'#EF4444', color:'#fff', borderRadius:20, padding:'2px 9px', fontSize:12, fontWeight:800 }}>{notifCount}</span>}
          </h3>
          {notifCount > 0 && <button onClick={markAllRead} style={{ background:'none', border:'none', color:'var(--saffron)', fontWeight:700, fontSize:13, cursor:'pointer' }}>Mark all read</button>}
        </div>

        {loading && <div style={{ display:'flex', justifyContent:'center', padding:20 }}><div className="spinner"/></div>}
        {!loading && notifs.length === 0 && <p style={{ color:'var(--text3)', fontSize:14, textAlign:'center', padding:'20px 0' }}>No notifications yet</p>}
        {notifs.map(n => (
          <div key={n.id} style={{
            padding:'12px 14px', borderRadius:12, marginBottom:8,
            background: n.is_read ? 'var(--cream)' : '#FFF3E8',
            border: `1px solid ${n.is_read ? 'var(--border)' : 'rgba(255,107,0,.2)'}`,
          }}>
            <div style={{ display:'flex', justifyContent:'space-between', gap:8, marginBottom:2 }}>
              <strong style={{ fontSize:14 }}>{n.title}</strong>
              {!n.is_read && <div style={{ width:8, height:8, borderRadius:'50%', background:'var(--saffron)', flexShrink:0, marginTop:4 }}/>}
            </div>
            {n.body && <p style={{ fontSize:13, color:'var(--text2)', marginBottom:4 }}>{n.body}</p>}
            <div style={{ fontSize:11, color:'var(--text3)' }}>
              {new Date(n.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}
            </div>
          </div>
        ))}
      </div>

      {/* Logout */}
      <button onClick={logout} className="btn-danger" style={{ width:'100%', padding:14, fontSize:15 }}>
        Logout
      </button>
    </div>
  );
}
