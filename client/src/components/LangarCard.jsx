import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const fmt12 = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':');
  const hr = parseInt(h);
  return `${hr > 12 ? hr - 12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
};
const fmtDate = (d) => {
  const date  = new Date(d);
  const today = new Date(); today.setHours(0,0,0,0);
  const diff  = date - today;
  if (diff < 86400000)  return '📅 Today';
  if (diff < 172800000) return '📅 Tomorrow';
  return `📅 ${date.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' })}`;
};

const LIVE_BADGE = {
  active:      { bg:'#D1FAE5', color:'#065F46', label:'🟢 Open Now' },
  ending_soon: { bg:'#FEF3C7', color:'#92400E', label:'🟡 Ending Soon' },
  upcoming:    { bg:'#EDE9FE', color:'#5B21B6', label:'🔵 Upcoming' },
  closed:      { bg:'#F3F4F6', color:'#6B7280', label:'⚫ Closed' },
};
const STATUS_BADGE = {
  pending:  { bg:'#FEF3C7', color:'#92400E', label:'⏳ Pending' },
  approved: null,
  rejected: { bg:'#FEE2E2', color:'#991B1B', label:'❌ Rejected' },
};
const TYPE_ICON = { daily:'🔄', weekly:'📆', special:'⭐' };

export default function LangarCard({ langar, onVerify, showVerify = false, showActions = false }) {
  const { isLoggedIn } = useAuth();
  const [liked,     setLiked]     = useState(false);
  const [likeCount, setLikeCount] = useState(langar.like_count || 0);
  const [myRating,  setMyRating]  = useState(0);
  const token = localStorage.getItem('token');

  const live  = LIVE_BADGE[langar.live_status] || LIVE_BADGE.upcoming;
  const sBadge = STATUS_BADGE[langar.status];
  const myVote = langar.my_verdict;

  const handleLike = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return toast.error('Login to like');
    try {
      const { data } = await axios.post(`/api/langars/${langar.id}/like`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLiked(data.liked);
      setLikeCount(c => data.liked ? c + 1 : c - 1);
    } catch { toast.error('Failed'); }
  };

  const handleRate = async (r) => {
    if (!isLoggedIn) return toast.error('Login to rate');
    try {
      await axios.post(`/api/langars/${langar.id}/rate`, { rating: r }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyRating(r);
      toast.success(`Rated ${r}★`);
    } catch { toast.error('Failed'); }
  };

  const mapsLink = `https://www.google.com/maps/dir/?api=1&destination=${langar.lat},${langar.lng}`;

  return (
    <div className="card" style={{ overflow:'hidden', transition:'transform .2s, box-shadow .2s', position:'relative' }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 28px rgba(255,107,0,.13)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}>

      {/* Photo */}
      {langar.photo_url && (
        <div style={{ height:150, overflow:'hidden', position:'relative' }}>
          <img src={langar.photo_url} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
          {/* Verified org badge */}
          {langar.org_verified ? (
            <span style={{ position:'absolute', top:8, right:8, background:'#FF6B00', color:'#fff',
              borderRadius:20, padding:'3px 10px', fontSize:11, fontWeight:800 }}>✔ Verified Org</span>
          ) : null}
        </div>
      )}

      <div style={{ padding:16 }}>
        {/* Title + status badges */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6, gap:8 }}>
          <h3 style={{ fontSize:16, fontWeight:700, flex:1 }}>
            {langar.title}
            {langar.org_verified && !langar.photo_url && (
              <span style={{ marginLeft:6, background:'#FF6B00', color:'#fff',
                borderRadius:20, padding:'1px 8px', fontSize:10, fontWeight:800, verticalAlign:'middle' }}>✔</span>
            )}
          </h3>
          <div style={{ display:'flex', flexDirection:'column', gap:4, alignItems:'flex-end' }}>
            {/* Live status */}
            <span style={{ ...{ padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:700, whiteSpace:'nowrap' },
              background:live.bg, color:live.color }}>{live.label}</span>
            {/* Pending/rejected override */}
            {sBadge && (
              <span style={{ ...{ padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:700 },
                background:sBadge.bg, color:sBadge.color }}>{sBadge.label}</span>
            )}
          </div>
        </div>

        {/* Type + date + time */}
        <div style={{ display:'flex', gap:10, marginBottom:6, flexWrap:'wrap', alignItems:'center' }}>
          <span style={{ fontSize:12, background:'#1E1E38', borderRadius:6, padding:'2px 8px', color:'#9090C0' }}>
            {TYPE_ICON[langar.langar_type] || '⭐'} {langar.langar_type || 'special'}
          </span>
          <span style={{ fontSize:13, color:'#FF6B00', fontWeight:600 }}>{fmtDate(langar.langar_date)}</span>
          <span style={{ fontSize:13, color:'var(--text2)' }}>🕐 {fmt12(langar.time_start)} – {fmt12(langar.time_end)}</span>
        </div>

        {/* Address + distance */}
        <p style={{ fontSize:13, color:'var(--text2)', marginBottom:4, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
          📍 {langar.address}
        </p>
        {langar.distance_km !== undefined && (
          <p style={{ fontSize:12, color:'#FF6B00', fontWeight:600, marginBottom:4 }}>
            📏 {langar.distance_km.toFixed(1)} km away
          </p>
        )}

        {/* Rating */}
        {langar.avg_rating > 0 && (
          <div style={{ display:'flex', gap:4, alignItems:'center', marginBottom:4 }}>
            {'⭐'.repeat(Math.round(langar.avg_rating))}
            <span style={{ fontSize:12, color:'var(--text2)' }}>
              {parseFloat(langar.avg_rating).toFixed(1)} ({langar.rating_count})
            </span>
          </div>
        )}

        {/* Description */}
        {langar.description && (
          <p style={{ fontSize:13, color:'var(--text2)', marginBottom:8, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
            {langar.description}
          </p>
        )}

        {/* Organizer */}
        {langar.organizer_name && (
          <p style={{ fontSize:12, color:'var(--text3)' }}>
            🙏 {langar.organizer_name}
            {langar.contact_phone && ` · 📞 ${langar.contact_phone}`}
          </p>
        )}

        {/* Vote counts for pending */}
        {langar.status === 'pending' && (
          <div style={{ display:'flex', gap:16, marginTop:10, padding:'8px 12px', background:'#FFF8F0', borderRadius:8 }}>
            <span style={{ fontSize:12, color:'#065F46', fontWeight:700 }}>✅ {langar.confirm_count || 0} / 2 confirmed</span>
            <span style={{ fontSize:12, color:'#991B1B', fontWeight:700 }}>🚩 {langar.report_count || 0} reported</span>
          </div>
        )}

        {/* Actions row */}
        <div style={{ display:'flex', gap:10, marginTop:12, alignItems:'center', flexWrap:'wrap' }}>
          {/* Like */}
          {langar.status === 'approved' && (
            <button onClick={handleLike}
              style={{ background: liked ? '#FEF3C7' : 'transparent', border:'1px solid #2A2A45',
                borderRadius:8, padding:'6px 12px', fontSize:13, cursor:'pointer',
                color: liked ? '#92400E' : 'var(--text2)', display:'flex', gap:4, alignItems:'center' }}>
              👍 {likeCount}
            </button>
          )}

          {/* Directions */}
          {langar.status === 'approved' && (
            <a href={mapsLink} target="_blank" rel="noopener noreferrer"
              style={{ background:'#1E1E38', border:'1px solid #2A2A45', borderRadius:8, padding:'6px 12px',
                fontSize:13, cursor:'pointer', color:'#60C8FF', textDecoration:'none', display:'flex', gap:4, alignItems:'center' }}>
              🗺️ Directions
            </a>
          )}

          {/* Detail link */}
          <Link to={`/langar/${langar.id}`}
            style={{ marginLeft:'auto', fontSize:12, color:'#FF6B00', textDecoration:'none', fontWeight:600 }}>
            Details →
          </Link>
        </div>

        {/* Star rating (for approved) */}
        {langar.status === 'approved' && isLoggedIn && !showVerify && (
          <div style={{ marginTop:8, display:'flex', gap:4 }}>
            {[1,2,3,4,5].map(s => (
              <button key={s} onClick={() => handleRate(s)}
                style={{ background:'none', border:'none', fontSize:18, cursor:'pointer',
                  color: s <= myRating ? '#FF6B00' : '#3A3A5A' }}>
                ★
              </button>
            ))}
            {myRating > 0 && <span style={{ fontSize:12, color:'var(--text2)', lineHeight:'28px' }}>Rated {myRating}★</span>}
          </div>
        )}

        {/* ── Verify actions ── */}
        {showVerify && langar.status === 'pending' && onVerify && (
          <div style={{ marginTop:12 }}>
            {myVote ? (
              <div style={{ padding:'9px 14px', background:'#F3F4F6', borderRadius:8, textAlign:'center', fontSize:13, color:'var(--text2)' }}>
                You voted: <strong>{myVote === 'confirm' ? '✅ Confirmed' : '🚩 Reported'}</strong>
              </div>
            ) : (
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={() => onVerify(langar.id, 'confirm')}
                  style={{ flex:1, padding:'9px 0', borderRadius:8, fontSize:13, fontWeight:700,
                    background:'#D1FAE5', color:'#065F46', border:'1.5px solid #6EE7B7', cursor:'pointer' }}>
                  ✅ Real Langar
                </button>
                <button onClick={() => onVerify(langar.id, 'report')}
                  style={{ flex:1, padding:'9px 0', borderRadius:8, fontSize:13, fontWeight:700,
                    background:'#FEE2E2', color:'#991B1B', border:'1.5px solid #FCA5A5', cursor:'pointer' }}>
                  🚩 Report Fake
                </button>
              </div>
            )}
          </div>
        )}

        {/* Report on approved */}
        {showVerify && langar.status === 'approved' && onVerify && (
          <div style={{ marginTop:12 }}>
            {myVote === 'report' ? (
              <div style={{ padding:'9px 14px', background:'#FEF2F2', borderRadius:8, textAlign:'center', fontSize:12, color:'#991B1B', fontWeight:600 }}>
                🚩 You already reported this langar
              </div>
            ) : (
              <button onClick={() => onVerify(langar.id, 'report')}
                style={{ width:'100%', padding:'9px 0', borderRadius:8, fontSize:13, fontWeight:700,
                  background:'#FEE2E2', color:'#991B1B', border:'1.5px solid #FCA5A5', cursor:'pointer' }}>
                🚩 Report as Fake
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
