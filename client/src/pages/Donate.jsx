import { Link } from 'react-router-dom';

const UPI_ID = 'gurukalan gar@upi'; // placeholder — replace with real UPI
const UPI_NAME = 'Guru ka Langar';

const ImpactCard = ({ amount, icon, desc }) => (
  <div className="card" style={{ padding:24, textAlign:'center' }}>
    <div style={{ fontSize:40, marginBottom:8 }}>{icon}</div>
    <div style={{ fontSize:26, fontWeight:800, color:'var(--saffron)', marginBottom:4 }}>₹{amount}</div>
    <p style={{ fontSize:13, color:'var(--text2)', lineHeight:1.6 }}>{desc}</p>
  </div>
);

export default function Donate() {
  const presets = [51, 101, 251, 501, 1001, 2501];

  const handleUPI = (amount) => {
    const url = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${amount}&cu=INR&tn=${encodeURIComponent('Donation - Guru ka Langar')}`;
    window.location.href = url;
  };

  return (
    <div style={{ maxWidth:900, margin:'0 auto', padding:'30px 16px' }}>
      {/* Hero */}
      <div style={{ textAlign:'center', marginBottom:40 }}>
        <div style={{ fontSize:60, marginBottom:12 }}>💛</div>
        <h1 style={{ fontSize:'clamp(24px,4vw,36px)', fontWeight:800, marginBottom:10 }}>Support Guru ka Langar</h1>
        <p style={{ color:'var(--text2)', fontSize:16, lineHeight:1.7, maxWidth:520, margin:'0 auto' }}>
          Your donation helps us keep the platform running, improve features, and expand our reach so more people can access free food. 100% of your donation goes to the mission.
        </p>
      </div>

      {/* Impact */}
      <div style={{ marginBottom:40 }}>
        <h2 style={{ textAlign:'center', fontSize:20, fontWeight:800, marginBottom:20 }}>Your Impact</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:14 }}>
          <ImpactCard amount="51"    icon="☕" desc="Covers server costs for one day" />
          <ImpactCard amount="251"   icon="🍽️" desc="Helps notify 50+ people about nearby langars" />
          <ImpactCard amount="501"   icon="📱" desc="Funds one week of SMS OTP for users" />
          <ImpactCard amount="1001"  icon="🗺️" desc="Pays for map hosting for a full month" />
          <ImpactCard amount="2501"  icon="🤝" desc="Sponsors a volunteer training session" />
          <ImpactCard amount="5001"  icon="🚀" desc="Funds a new feature development sprint" />
        </div>
      </div>

      {/* Donate section */}
      <div className="card" style={{ padding:'clamp(24px,4vw,48px)', maxWidth:520, margin:'0 auto 32px' }}>
        <h2 style={{ fontSize:20, fontWeight:800, marginBottom:20, textAlign:'center' }}>Donate Now</h2>

        {/* Preset amounts */}
        <div style={{ marginBottom:24 }}>
          <label className="label">Choose Amount</label>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
            {presets.map(a => (
              <button key={a} onClick={() => handleUPI(a)}
                style={{ padding:'14px 8px', borderRadius:12, border:'2px solid var(--border)', background:'#fff',
                  fontWeight:700, fontSize:15, cursor:'pointer', transition:'all .15s',
                  color:'var(--text1)' }}
                onMouseEnter={e => { e.target.style.borderColor='var(--saffron)'; e.target.style.background='#FFF3E8'; e.target.style.color='var(--saffron)'; }}
                onMouseLeave={e => { e.target.style.borderColor='var(--border)'; e.target.style.background='#fff'; e.target.style.color='var(--text1)'; }}>
                ₹{a}
              </button>
            ))}
          </div>
        </div>

        {/* UPI */}
        <div style={{ marginBottom:20 }}>
          <label className="label">UPI ID (copy & pay)</label>
          <div style={{ display:'flex', gap:8 }}>
            <input className="input" readOnly value={UPI_ID} style={{ flex:1, fontSize:14 }} />
            <button onClick={() => { navigator.clipboard?.writeText(UPI_ID); }}
              className="btn-secondary" style={{ whiteSpace:'nowrap', fontSize:13 }}>
              📋 Copy
            </button>
          </div>
          <p style={{ fontSize:12, color:'var(--text3)', marginTop:6 }}>Open any UPI app (GPay, PhonePe, Paytm) and pay to this ID</p>
        </div>

        {/* Pay buttons */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:16 }}>
          <button onClick={() => handleUPI(101)}
            style={{ padding:'14px', borderRadius:12, background:'#1565C0', color:'#fff', fontWeight:700, fontSize:14, border:'none', cursor:'pointer' }}>
            💳 GPay / PhonePe
          </button>
          <button onClick={() => handleUPI(101)}
            style={{ padding:'14px', borderRadius:12, background:'#00B0FF', color:'#fff', fontWeight:700, fontSize:14, border:'none', cursor:'pointer' }}>
            💙 Paytm / BHIM
          </button>
        </div>

        <div style={{ textAlign:'center', padding:'14px', background:'var(--cream2)', borderRadius:12, fontSize:13, color:'var(--text2)' }}>
          🔒 Secure payment. No card details stored. UPI only.
        </div>
      </div>

      {/* Other ways */}
      <div className="card" style={{ padding:28, marginBottom:32 }}>
        <h3 style={{ fontSize:18, fontWeight:800, marginBottom:16 }}>Other Ways to Help</h3>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:16 }}>
          {[
            { icon:'📢', title:'Spread the Word', desc:'Share with your WhatsApp groups, family, and gurudwara contacts.' },
            { icon:'🤝', title:'Volunteer', desc:'Help on the ground. Register as a volunteer in your area.', link:'/volunteer' },
            { icon:'🏢', title:'Partner with Us', desc:'Are you a Gurudwara or NGO? Get your org verified and reach more people.', link:'/contact' },
            { icon:'💻', title:'Contribute Code', desc:'Open source project. Developers can contribute on GitHub.', ext:'https://github.com' },
          ].map(({ icon, title, desc, link, ext }) => (
            <div key={title} style={{ padding:20, background:'var(--cream)', borderRadius:14, border:'1px solid var(--border)' }}>
              <div style={{ fontSize:28, marginBottom:8 }}>{icon}</div>
              <h4 style={{ fontWeight:700, fontSize:14, marginBottom:4 }}>{title}</h4>
              <p style={{ fontSize:13, color:'var(--text2)', marginBottom:10 }}>{desc}</p>
              {link && <Link to={link} style={{ fontSize:13, color:'var(--saffron)', fontWeight:700 }}>Learn more →</Link>}
              {ext && <a href={ext} target="_blank" rel="noopener noreferrer" style={{ fontSize:13, color:'var(--saffron)', fontWeight:700 }}>View →</a>}
            </div>
          ))}
        </div>
      </div>

      {/* Transparency */}
      <div style={{ textAlign:'center', padding:'24px', background:'var(--cream2)', borderRadius:16, fontSize:14, color:'var(--text2)' }}>
        <strong>100% Transparent.</strong> All donations go directly to platform maintenance and community growth. We don't take any cut. Questions? <Link to="/contact" style={{ color:'var(--saffron)', fontWeight:700 }}>Contact us.</Link>
      </div>
    </div>
  );
}
