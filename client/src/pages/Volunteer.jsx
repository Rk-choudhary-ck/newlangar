import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Volunteer() {
  const { user } = useAuth();
  const [form, setForm] = useState({ skills: '', availability: '', area: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');

  if (user?.is_volunteer) {
    return (
      <div style={{ maxWidth:600, margin:'60px auto', padding:'0 20px', textAlign:'center' }}>
        <div className="card" style={{ padding:40 }}>
          <div style={{ fontSize:60, marginBottom:16 }}>🤝</div>
          <h2 style={{ fontSize:22, fontWeight:800, marginBottom:8 }}>You're a Volunteer!</h2>
          <p style={{ color:'var(--text2)' }}>Thank you for registering as a volunteer. The admin team will review your application and get in touch.</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/community/volunteer', form, { headers: { Authorization: `Bearer ${token}` } });
      setSubmitted(true);
      toast.success('Volunteer registration submitted! 🙏');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit');
    } finally { setLoading(false); }
  };

  if (submitted) {
    return (
      <div style={{ maxWidth:600, margin:'60px auto', padding:'0 20px', textAlign:'center' }}>
        <div className="card" style={{ padding:40 }}>
          <div style={{ fontSize:60, marginBottom:16 }}>🙏</div>
          <h2 style={{ fontSize:22, fontWeight:800, marginBottom:8 }}>Thank you!</h2>
          <p style={{ color:'var(--text2)' }}>Your volunteer registration has been submitted. We'll be in touch soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth:640, margin:'40px auto', padding:'0 20px' }}>
      {/* Hero */}
      <div style={{ textAlign:'center', marginBottom:32 }}>
        <div style={{ fontSize:56, marginBottom:12 }}>🤝</div>
        <h1 style={{ fontSize:28, fontWeight:800, marginBottom:8 }}>Become a Volunteer</h1>
        <p style={{ color:'var(--text2)', fontSize:15, lineHeight:1.6 }}>
          Join our network of sevaadars and help connect people with free food in your community.
          Together we can ensure no one goes hungry.
        </p>
      </div>

      {/* Why volunteer */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:28 }}>
        {[
          ['🏷️', 'Verified Badge', 'Get a volunteer badge on your profile'],
          ['📍', 'Local Impact',   'Help people in your own neighbourhood'],
          ['🌟', 'Trust Points',   'Earn extra trust score for verified sewa'],
          ['📢', 'Early Access',   'Get notified first about new langars'],
        ].map(([icon, title, desc]) => (
          <div key={title} className="card" style={{ padding:16, textAlign:'center' }}>
            <div style={{ fontSize:28, marginBottom:8 }}>{icon}</div>
            <div style={{ fontWeight:700, fontSize:14, marginBottom:4 }}>{title}</div>
            <div style={{ fontSize:12, color:'var(--text2)' }}>{desc}</div>
          </div>
        ))}
      </div>

      {/* Form */}
      <div className="card" style={{ padding:28 }}>
        <h2 style={{ fontSize:18, fontWeight:700, marginBottom:20 }}>Volunteer Registration</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom:16 }}>
            <label style={{ display:'block', fontSize:13, fontWeight:600, marginBottom:6, color:'var(--text2)' }}>
              Skills / How can you help? *
            </label>
            <textarea
              value={form.skills}
              onChange={e => setForm(f => ({ ...f, skills: e.target.value }))}
              required
              rows={3}
              placeholder="e.g., I can help set up langars, transport food, do social media outreach..."
              style={{ width:'100%', background:'#1A1A2E', border:'1px solid #2A2A45', borderRadius:10,
                color:'#fff', padding:12, fontSize:14, boxSizing:'border-box', resize:'vertical', fontFamily:'inherit' }}
            />
          </div>

          <div style={{ marginBottom:16 }}>
            <label style={{ display:'block', fontSize:13, fontWeight:600, marginBottom:6, color:'var(--text2)' }}>
              Availability *
            </label>
            <input
              value={form.availability}
              onChange={e => setForm(f => ({ ...f, availability: e.target.value }))}
              required
              placeholder="e.g., Weekends, evenings after 6 PM, anytime..."
              style={{ width:'100%', background:'#1A1A2E', border:'1px solid #2A2A45', borderRadius:10,
                color:'#fff', padding:12, fontSize:14, boxSizing:'border-box' }}
            />
          </div>

          <div style={{ marginBottom:24 }}>
            <label style={{ display:'block', fontSize:13, fontWeight:600, marginBottom:6, color:'var(--text2)' }}>
              Area / Locality *
            </label>
            <input
              value={form.area}
              onChange={e => setForm(f => ({ ...f, area: e.target.value }))}
              required
              placeholder="e.g., Connaught Place, Delhi; Sector 17, Chandigarh..."
              style={{ width:'100%', background:'#1A1A2E', border:'1px solid #2A2A45', borderRadius:10,
                color:'#fff', padding:12, fontSize:14, boxSizing:'border-box' }}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}
            style={{ width:'100%', padding:'14px', fontSize:16, fontWeight:700 }}>
            {loading ? '⏳ Submitting...' : '🙏 Register as Volunteer'}
          </button>
        </form>
      </div>

      {/* NGO / Gurudwara box */}
      <div style={{ marginTop:24, padding:20, background:'rgba(255,107,0,.08)', border:'1px solid rgba(255,107,0,.2)', borderRadius:12 }}>
        <h3 style={{ fontWeight:700, marginBottom:6 }}>🏢 Are you a Gurudwara or NGO?</h3>
        <p style={{ fontSize:14, color:'var(--text2)', lineHeight:1.6 }}>
          Register your organisation to get a verified ✔ badge on all your langars. 
          Contact us at <strong style={{ color:'#FF6B00' }}>verify@gurukalan gar.org</strong> with your organisation details.
        </p>
      </div>
    </div>
  );
}
