import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const fmt12 = (t) => {
  if (!t) return '';
  const [h, m] = t.toString().slice(0,5).split(':');
  const hr = parseInt(h);
  return `${hr > 12 ? hr - 12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
};

const LIVE = {
  active:      { label:'🟢 Open Now',    bg:'#D1FAE5', color:'#065F46' },
  ending_soon: { label:'🟡 Ending Soon', bg:'#FEF3C7', color:'#92400E' },
  upcoming:    { label:'🔵 Upcoming',    bg:'#EDE9FE', color:'#5B21B6' },
  closed:      { label:'⚫ Closed',      bg:'#F3F4F6', color:'#6B7280' },
};

export default function LangarDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [langar,     setLangar]     = useState(null);
  const [comments,   setComments]   = useState([]);
  const [newComment, setNewComment] = useState('');
  const [myRating,   setMyRating]   = useState(0);
  const [liked,      setLiked]      = useState(false);
  const [likeCount,  setLikeCount]  = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    Promise.all([
      axios.get(`/api/langars/${id}`),
      axios.get(`/api/langars/${id}/comments`),
    ]).then(([lRes, cRes]) => {
      setLangar(lRes.data.langar);
      setLikeCount(lRes.data.langar.like_count || 0);
      setComments(cRes.data.comments);
    }).catch(() => { toast.error('Langar not found'); navigate('/langars'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleLike = async () => {
    if (!isLoggedIn) return toast.error('Please login to like');
    const { data } = await axios.post(`/api/langars/${id}/like`, {}, { headers: { Authorization: `Bearer ${token}` } });
    setLiked(data.liked);
    setLikeCount(c => data.liked ? c + 1 : c - 1);
  };

  const handleRate = async (r) => {
    if (!isLoggedIn) return toast.error('Please login to rate');
    await axios.post(`/api/langars/${id}/rate`, { rating: r }, { headers: { Authorization: `Bearer ${token}` } });
    setMyRating(r);
    toast.success(`Rated ${r}★`);
    const { data } = await axios.get(`/api/langars/${id}`);
    setLangar(data.langar);
  };

  const submitComment = async () => {
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      await axios.post(`/api/langars/${id}/comments`, { body: newComment }, { headers: { Authorization: `Bearer ${token}` } });
      setNewComment('');
      const { data } = await axios.get(`/api/langars/${id}/comments`);
      setComments(data.comments);
      toast.success('Comment posted!');
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
    finally { setSubmitting(false); }
  };

  if (loading) return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'60vh' }}>
      <div className="spinner" />
    </div>
  );
  if (!langar) return null;

  const live = LIVE[langar.live_status] || LIVE.upcoming;
  const mapsDir = `https://www.google.com/maps/dir/?api=1&destination=${langar.lat},${langar.lng}`;

  return (
    <div style={{ maxWidth:720, margin:'0 auto', padding:'20px 16px' }}>
      {/* Back */}
      <button onClick={() => navigate('/langars')} style={{ background:'none', border:'none', color:'var(--saffron)', fontWeight:700, fontSize:14, cursor:'pointer', marginBottom:16, display:'flex', alignItems:'center', gap:6 }}>
        ← Back to Langars
      </button>

      {/* Photo */}
      {langar.photo_url && (
        <div style={{ borderRadius:20, overflow:'hidden', marginBottom:20, height:240, position:'relative' }}>
          <img src={langar.photo_url} alt={langar.title} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          <div style={{ position:'absolute', top:14, left:14 }}>
            <span style={{ ...live, padding:'5px 14px', borderRadius:20, fontSize:13, fontWeight:700 }}>{live.label}</span>
          </div>
          {langar.org_verified && (
            <div style={{ position:'absolute', top:14, right:14, background:'var(--saffron)', color:'#fff', borderRadius:20, padding:'4px 12px', fontSize:12, fontWeight:800 }}>✔ Verified Org</div>
          )}
        </div>
      )}

      {/* Main card */}
      <div className="card" style={{ padding:'clamp(20px,4vw,32px)', marginBottom:20 }}>
        {/* Title + live */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:12, marginBottom:16, flexWrap:'wrap' }}>
          <div style={{ flex:1 }}>
            <h1 style={{ fontSize:'clamp(20px,4vw,28px)', fontWeight:800, marginBottom:4 }}>
              {langar.title}
              {langar.org_verified && !langar.photo_url && (
                <span style={{ marginLeft:10, background:'var(--saffron)', color:'#fff', borderRadius:20, padding:'2px 10px', fontSize:12, fontWeight:800, verticalAlign:'middle' }}>✔</span>
              )}
            </h1>
            {langar.org_name && <div style={{ fontSize:13, color:'var(--text3)' }}>🏢 {langar.org_name}</div>}
          </div>
          {!langar.photo_url && (
            <span style={{ padding:'5px 14px', borderRadius:20, fontSize:13, fontWeight:700, background:live.bg, color:live.color, whiteSpace:'nowrap' }}>{live.label}</span>
          )}
        </div>

        {/* Info grid */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:10, marginBottom:20 }}>
          {[
            ['📅 Date',  new Date(langar.langar_date).toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })],
            ['🕐 Time',  `${fmt12(langar.time_start)} – ${fmt12(langar.time_end)}`],
            ['🔄 Type',  (langar.langar_type || 'special').charAt(0).toUpperCase() + (langar.langar_type || 'special').slice(1)],
            ['📍 Area',  langar.address],
          ].map(([k, v]) => (
            <div key={k} style={{ background:'var(--cream)', borderRadius:12, padding:'12px 16px' }}>
              <div style={{ fontSize:11, color:'var(--text3)', fontWeight:700, marginBottom:3 }}>{k}</div>
              <div style={{ fontSize:14, color:'var(--text1)', fontWeight:500 }}>{v}</div>
            </div>
          ))}
        </div>

        {langar.description && (
          <p style={{ fontSize:15, color:'var(--text2)', lineHeight:1.8, marginBottom:18 }}>{langar.description}</p>
        )}

        {(langar.organizer_name || langar.contact_phone) && (
          <div style={{ background:'#FFF3E8', borderRadius:12, padding:'12px 16px', marginBottom:18 }}>
            {langar.organizer_name && <div style={{ fontSize:14, fontWeight:700, marginBottom:2 }}>🙏 {langar.organizer_name}</div>}
            {langar.contact_phone  && <a href={`tel:${langar.contact_phone}`} style={{ fontSize:13, color:'var(--saffron)', fontWeight:600 }}>📞 {langar.contact_phone}</a>}
          </div>
        )}

        {/* Stats */}
        <div style={{ display:'flex', gap:16, marginBottom:20, flexWrap:'wrap' }}>
          <span style={{ fontSize:13, color:'var(--text2)' }}>👍 {likeCount}</span>
          {langar.avg_rating > 0 && (
            <span style={{ fontSize:13, color:'var(--text2)' }}>⭐ {parseFloat(langar.avg_rating).toFixed(1)} ({langar.rating_count})</span>
          )}
          <span style={{ fontSize:13, color:'var(--text2)' }}>💬 {comments.length} comments</span>
          {langar.posted_by && <span style={{ fontSize:13, color:'var(--text3)' }}>By {langar.posted_by}</span>}
        </div>

        {/* Action buttons */}
        <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom: isLoggedIn ? 20 : 0 }}>
          <button onClick={handleLike} style={{
            background: liked ? '#FEF3C7' : 'var(--cream)', border:'2px solid var(--border)',
            borderRadius:12, padding:'10px 18px', fontSize:14, fontWeight:700, cursor:'pointer',
            color: liked ? '#92400E' : 'var(--text2)',
          }}>
            👍 {liked ? 'Liked' : 'Like'}
          </button>
          <a href={mapsDir} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ padding:'10px 20px', fontSize:14 }}>
            🗺️ Get Directions
          </a>
        </div>

        {/* Star rating */}
        {isLoggedIn && langar.status === 'approved' && (
          <div>
            <div style={{ fontSize:13, color:'var(--text2)', marginBottom:6 }}>Rate this langar:</div>
            <div style={{ display:'flex', gap:4 }}>
              {[1,2,3,4,5].map(s => (
                <button key={s} onClick={() => handleRate(s)} style={{
                  background:'none', border:'none', fontSize:28, cursor:'pointer',
                  color: s <= myRating ? 'var(--saffron)' : '#D1D5DB', transition:'color .1s, transform .1s',
                  transform: s <= myRating ? 'scale(1.15)' : 'scale(1)',
                }}>★</button>
              ))}
              {myRating > 0 && <span style={{ fontSize:13, color:'var(--text3)', alignSelf:'center', marginLeft:6 }}>Your rating: {myRating}★</span>}
            </div>
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="card" style={{ padding:'clamp(20px,4vw,32px)' }}>
        <h2 style={{ fontSize:20, fontWeight:800, marginBottom:20 }}>💬 Comments</h2>

        {isLoggedIn ? (
          <div style={{ marginBottom:24 }}>
            <textarea
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="Share your experience, feedback, or tips..."
              rows={3}
              style={{ width:'100%', padding:'12px 16px', borderRadius:14, border:'2px solid var(--border)',
                color:'var(--text1)', fontSize:14, resize:'vertical', fontFamily:'inherit',
                background:'#fff', transition:'border-color .18s', marginBottom:10 }}
              onFocus={e => e.target.style.borderColor='var(--saffron)'}
              onBlur={e => e.target.style.borderColor='var(--border)'}
            />
            <button onClick={submitComment} className="btn-primary" disabled={submitting || !newComment.trim()}
              style={{ fontSize:14, padding:'10px 24px' }}>
              {submitting ? '⏳ Posting...' : '📩 Post Comment'}
            </button>
          </div>
        ) : (
          <div style={{ background:'var(--cream)', borderRadius:14, padding:'18px 20px', marginBottom:24, display:'flex', gap:14, alignItems:'center', flexWrap:'wrap' }}>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, marginBottom:2 }}>Login to comment</div>
              <div style={{ fontSize:13, color:'var(--text2)' }}>Share your experience and help others</div>
            </div>
            <Link to="/login" className="btn-primary" style={{ fontSize:13, padding:'9px 18px' }}>Login →</Link>
          </div>
        )}

        {comments.length === 0 ? (
          <div style={{ textAlign:'center', padding:'32px 20px', color:'var(--text3)', fontSize:14 }}>
            <div style={{ fontSize:40, marginBottom:10 }}>💬</div>
            No comments yet. Be the first to share your experience!
          </div>
        ) : (
          <div>
            {comments.map((c, i) => (
              <div key={c.id} style={{
                paddingTop: i > 0 ? 16 : 0,
                marginTop: i > 0 ? 16 : 0,
                borderTop: i > 0 ? '1px solid var(--border)' : 'none',
              }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6, gap:8 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#FF6B00,#CC5500)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:800, fontSize:13 }}>
                      {c.author?.[0]?.toUpperCase()}
                    </div>
                    <span style={{ fontWeight:700, fontSize:14 }}>
                      {c.author}
                      {c.org_verified && <span style={{ marginLeft:6, color:'var(--saffron)', fontSize:11 }}>✔</span>}
                    </span>
                  </div>
                  <span style={{ fontSize:12, color:'var(--text3)', whiteSpace:'nowrap' }}>
                    {new Date(c.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}
                  </span>
                </div>
                <p style={{ fontSize:14, color:'var(--text2)', lineHeight:1.7, paddingLeft:40 }}>{c.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
