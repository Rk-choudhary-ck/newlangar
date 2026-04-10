import { useState } from 'react';
import toast from 'react-hot-toast';

export default function Contact() {
  const [form, setForm] = useState({ name:'', email:'', subject:'general', message:'' });
  const [sent, setSent] = useState(false);
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    // In production, POST to /api/contact
    setSent(true);
    toast.success('Message sent! We\'ll reply within 24 hours.');
  };

  const contacts = [
    { icon:'📧', label:'Email', value:'contact@gurukalangar.org', href:'mailto:contact@gurukalangar.org' },
    { icon:'📞', label:'Phone', value:'+91 98765 43210', href:'tel:+919876543210' },
    { icon:'💬', label:'WhatsApp', value:'+91 98765 43210', href:'https://wa.me/919876543210' },
    { icon:'📍', label:'Based In', value:'India', href:null },
  ];

  return (
    <div style={{ maxWidth:900, margin:'0 auto', padding:'30px 16px' }}>
      <div style={{ textAlign:'center', marginBottom:40 }}>
        <div style={{ fontSize:52, marginBottom:12 }}>📞</div>
        <h1 style={{ fontSize:'clamp(24px,4vw,34px)', fontWeight:800, marginBottom:8 }}>Contact Us</h1>
        <p style={{ color:'var(--text2)', fontSize:15 }}>We'd love to hear from you. Usually reply within 24 hours.</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:24, marginBottom:32 }}>
        {/* Form */}
        <div className="card" style={{ padding:28 }}>
          <h2 style={{ fontSize:18, fontWeight:800, marginBottom:20 }}>Send a Message</h2>
          {sent ? (
            <div style={{ textAlign:'center', padding:'40px 20px' }}>
              <div style={{ fontSize:52, marginBottom:12 }}>✅</div>
              <h3 style={{ fontWeight:700, marginBottom:8 }}>Message Sent!</h3>
              <p style={{ color:'var(--text2)', fontSize:14 }}>We'll get back to you within 24 hours.</p>
              <button onClick={() => setSent(false)} className="btn-primary" style={{ marginTop:16 }}>Send Another</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom:14 }}>
                <label className="label">Name *</label>
                <input className="input" placeholder="Your name" value={form.name} onChange={set('name')} required />
              </div>
              <div style={{ marginBottom:14 }}>
                <label className="label">Email *</label>
                <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
              </div>
              <div style={{ marginBottom:14 }}>
                <label className="label">Subject</label>
                <select className="input" value={form.subject} onChange={set('subject')}>
                  <option value="general">General Query</option>
                  <option value="org_verify">Organisation Verification</option>
                  <option value="volunteer">Volunteer Inquiry</option>
                  <option value="report">Report an Issue</option>
                  <option value="partnership">Partnership</option>
                  <option value="donation">Donation</option>
                  <option value="technical">Technical Issue</option>
                </select>
              </div>
              <div style={{ marginBottom:20 }}>
                <label className="label">Message *</label>
                <textarea className="input" placeholder="How can we help you?" rows={5} value={form.message} onChange={set('message')} required style={{ resize:'vertical' }} />
              </div>
              <button type="submit" className="btn-primary" style={{ width:'100%', padding:14, fontSize:15 }}>
                📩 Send Message
              </button>
            </form>
          )}
        </div>

        {/* Contact info */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ fontSize:17, fontWeight:800, marginBottom:16 }}>Get In Touch</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              {contacts.map(({ icon, label, value, href }) => (
                <div key={label} style={{ display:'flex', gap:12, alignItems:'center' }}>
                  <div style={{ width:40, height:40, borderRadius:12, background:'#FFF3E8', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>{icon}</div>
                  <div>
                    <div style={{ fontSize:12, color:'var(--text3)', fontWeight:600 }}>{label}</div>
                    {href ? (
                      <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
                        style={{ fontSize:14, fontWeight:600, color:'var(--saffron)' }}>{value}</a>
                    ) : (
                      <div style={{ fontSize:14, fontWeight:600 }}>{value}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding:24 }}>
            <h3 style={{ fontSize:17, fontWeight:800, marginBottom:12 }}>For Organisations</h3>
            <p style={{ fontSize:14, color:'var(--text2)', lineHeight:1.7, marginBottom:14 }}>
              Are you a Gurudwara, temple, NGO, or community kitchen? Get your organisation verified for a trust badge and priority listing.
            </p>
            <div style={{ fontSize:13, color:'var(--text2)', lineHeight:1.7 }}>
              <p><strong>To verify, send:</strong></p>
              <ul style={{ paddingLeft:16, marginTop:6 }}>
                <li>Organisation name & address</li>
                <li>Contact person details</li>
                <li>Registration certificate (if any)</li>
                <li>Description of your langar service</li>
              </ul>
            </div>
          </div>

          <div className="card" style={{ padding:24 }}>
            <h3 style={{ fontSize:17, fontWeight:800, marginBottom:12 }}>Response Times</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {[
                ['General queries', '24 hours'],
                ['Technical issues', '12 hours'],
                ['Org verification', '2-3 days'],
                ['Urgent / Safety', '2 hours'],
              ].map(([type, time]) => (
                <div key={type} style={{ display:'flex', justifyContent:'space-between', fontSize:14 }}>
                  <span style={{ color:'var(--text2)' }}>{type}</span>
                  <span style={{ fontWeight:700, color:'var(--saffron)' }}>{time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
