import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Feature = ({ icon, title, desc }) => (
  <div className="card" style={{ padding:24, display:'flex', gap:16, alignItems:'flex-start' }}>
    <div style={{ width:48, height:48, borderRadius:14, background:'#FFF3E8', display:'flex', alignItems:'center', justifyContent:'center', fontSize:24, flexShrink:0 }}>{icon}</div>
    <div>
      <h3 style={{ fontSize:15, fontWeight:700, marginBottom:4 }}>{title}</h3>
      <p style={{ fontSize:13, color:'var(--text2)', lineHeight:1.6 }}>{desc}</p>
    </div>
  </div>
);

const Step = ({ n, icon, title, desc, last }) => (
  <div style={{ display:'flex', gap:16, alignItems:'flex-start' }}>
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', flexShrink:0 }}>
      <div style={{ width:48, height:48, borderRadius:'50%', background:'var(--saffron)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, fontWeight:800 }}>{icon}</div>
      {!last && <div style={{ width:2, height:40, background:'rgba(255,107,0,.2)', marginTop:4 }} />}
    </div>
    <div style={{ paddingTop:8 }}>
      <div style={{ fontSize:11, color:'var(--saffron)', fontWeight:700, marginBottom:2 }}>STEP {n}</div>
      <h3 style={{ fontSize:15, fontWeight:700, marginBottom:4 }}>{title}</h3>
      <p style={{ fontSize:13, color:'var(--text2)', lineHeight:1.5 }}>{desc}</p>
    </div>
  </div>
);

const FEATURES = [
  { icon:'🟢', title:'Real-Time Status', desc:'Know if a langar is Open Now, Ending Soon, or Upcoming. Updated live every 15 minutes.' },
  { icon:'🔥', title:'Hunger Mode', desc:'Tap once to see the nearest currently-active langar. Emergency food in seconds.' },
  { icon:'🛡️', title:'Trust Score System', desc:'Users earn reputation. Verified orgs & high-trust users get posts approved instantly.' },
  { icon:'🗺️', title:'Map + Directions', desc:'Visual map with filters by distance, type, and status. One-tap Google Maps directions.' },
  { icon:'⭐', title:'Ratings & Reviews', desc:'Community rates and comments on langars so you always find the best ones.' },
  { icon:'✔️', title:'Verified Orgs', desc:'Gurudwaras and NGOs get a verified badge for instant trust and credibility.' },
];

export default function Home() {
  const { isLoggedIn } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section style={{ background:'linear-gradient(135deg,#1A1A2E 0%,#0F3460 100%)', padding:'70px 20px', textAlign:'center', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-60, right:-60, width:300, height:300, borderRadius:'50%', background:'rgba(255,107,0,.06)' }} />
        <div style={{ position:'absolute', bottom:-80, left:-40, width:240, height:240, borderRadius:'50%', background:'rgba(244,168,0,.06)' }} />
        <div style={{ position:'relative', maxWidth:680, margin:'0 auto' }}>
          <div style={{ display:'inline-block', background:'rgba(255,107,0,.15)', border:'1px solid rgba(255,107,0,.3)', borderRadius:30, padding:'6px 18px', fontSize:13, color:'#FFB366', fontWeight:600, marginBottom:20 }}>
            🙏 Seva · ਸੇਵਾ · सेवा — Always Free
          </div>
          <h1 style={{ color:'#fff', fontSize:'clamp(30px,6vw,54px)', fontWeight:800, lineHeight:1.15, marginBottom:12 }}>
            Find Free Langar<br/>Near You
          </h1>
          <p style={{ color:'#A0A0C0', fontSize:'clamp(14px,2.5vw,18px)', lineHeight:1.7, marginBottom:36, maxWidth:520, margin:'0 auto 36px' }}>
            Community-verified free meals across India. In the true spirit of Sewa — no one goes hungry. 🍽️
          </p>
          <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
            <Link to="/langars" className="btn-primary" style={{ fontSize:16, padding:'15px 32px' }}>🍽️ Find Langar Near Me</Link>
            <Link to="/map" className="btn-ghost" style={{ fontSize:15, padding:'14px 28px', borderColor:'rgba(255,255,255,.3)', color:'#fff' }}>🗺️ Open Map</Link>
          </div>
          <div style={{ marginTop:20 }}>
            <Link to="/langars?hunger=1" style={{ color:'#FCA5A5', fontSize:14, fontWeight:600, textDecoration:'underline' }}>
              🔥 I'm hungry right now — show nearest open langar
            </Link>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <div style={{ background:'var(--saffron)', padding:'16px 20px' }}>
        <div style={{ maxWidth:900, margin:'0 auto', display:'flex', justifyContent:'center', gap:'clamp(20px,5vw,48px)', flexWrap:'wrap' }}>
          {[['100%','Free Always'],['5 km','Default Range'],['15 min','Status Update'],['3 Lang','EN · HI · PA']].map(([n,l]) => (
            <div key={l} style={{ textAlign:'center', color:'#fff' }}>
              <div style={{ fontSize:18, fontWeight:800 }}>{n}</div>
              <div style={{ fontSize:11, opacity:.85 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section style={{ maxWidth:1100, margin:'60px auto', padding:'0 16px' }}>
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <h2 className="section-title">Why Guru ka Langar?</h2>
          <p className="section-sub">Built for real people, with community at its heart</p>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:16 }}>
          {FEATURES.map(f => <Feature key={f.title} {...f} />)}
        </div>
      </section>

      {/* How it works */}
      <section style={{ background:'#1A1A2E', padding:'60px 20px' }}>
        <div style={{ maxWidth:640, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:40 }}>
            <h2 style={{ color:'#fff', fontSize:'clamp(22px,4vw,30px)', fontWeight:800, marginBottom:8 }}>How It Works</h2>
            <p style={{ color:'#9B9BB0' }}>Simple. Honest. Community-powered.</p>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
            <Step n="1" icon="📝" title="Someone adds a langar" desc="With photo, location and timings. GPS-tagged for accuracy." />
            <Step n="2" icon="⚡" title="Smart auto-approval" desc="Verified orgs and trusted users get instantly approved. Others go to admin review." />
            <Step n="3" icon="✅" title="Goes live on map" desc="Status updates every 15 min — Open, Ending Soon, Closed." last />
          </div>
          <div style={{ marginTop:36, padding:'16px 20px', background:'rgba(255,107,0,.12)', border:'1px solid rgba(255,107,0,.25)', borderRadius:14 }}>
            <p style={{ color:'#FFB366', fontSize:14, textAlign:'center' }}>
              🛡️ Fake reports trigger <strong>warnings → temp ban → permanent block</strong>. Trust earned, not given.
            </p>
          </div>
        </div>
      </section>

      {/* CTA split */}
      <section style={{ padding:'60px 20px' }}>
        <div style={{ maxWidth:900, margin:'0 auto', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:20 }}>
          <div className="card" style={{ padding:32, background:'linear-gradient(135deg,#FFF3E8,#FFE8CC)', border:'1px solid rgba(255,107,0,.2)', textAlign:'center' }}>
            <div style={{ fontSize:48, marginBottom:12 }}>🙏</div>
            <h3 style={{ fontSize:20, fontWeight:800, marginBottom:8 }}>Know a Langar?</h3>
            <p style={{ color:'var(--text2)', fontSize:14, marginBottom:20 }}>Add it in 2 minutes. Help someone today.</p>
            <Link to={isLoggedIn ? '/add' : '/register'} className="btn-primary" style={{ width:'100%', justifyContent:'center' }}>
              {isLoggedIn ? '+ Add Langar' : 'Register & Add'}
            </Link>
          </div>
          <div className="card" style={{ padding:32, background:'linear-gradient(135deg,#F0FFF4,#D1FAE5)', border:'1px solid rgba(5,150,105,.2)', textAlign:'center' }}>
            <div style={{ fontSize:48, marginBottom:12 }}>💛</div>
            <h3 style={{ fontSize:20, fontWeight:800, marginBottom:8 }}>Support the Mission</h3>
            <p style={{ color:'var(--text2)', fontSize:14, marginBottom:20 }}>Donate to help us keep running & grow.</p>
            <Link to="/donate" style={{ width:'100%', display:'block', background:'#059669', color:'#fff', borderRadius:14, padding:'13px', fontWeight:700, fontSize:15, textAlign:'center' }}>
              💛 Donate Now
            </Link>
          </div>
          <div className="card" style={{ padding:32, background:'linear-gradient(135deg,#EDE9FE,#DDD6FE)', border:'1px solid rgba(109,40,217,.15)', textAlign:'center' }}>
            <div style={{ fontSize:48, marginBottom:12 }}>🤝</div>
            <h3 style={{ fontSize:20, fontWeight:800, marginBottom:8 }}>Become a Volunteer</h3>
            <p style={{ color:'var(--text2)', fontSize:14, marginBottom:20 }}>Join our sewa network and make a difference.</p>
            <Link to="/volunteer" style={{ width:'100%', display:'block', background:'#7C3AED', color:'#fff', borderRadius:14, padding:'13px', fontWeight:700, fontSize:15, textAlign:'center' }}>
              🤝 Join Us
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background:'#1A1A2E', padding:'40px 20px' }}>
        <div style={{ maxWidth:1100, margin:'0 auto' }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:32, marginBottom:32 }}>
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
                <span style={{ fontSize:24 }}>🪷</span>
                <span style={{ color:'#fff', fontWeight:800, fontSize:16 }}>Guru ka Langar</span>
              </div>
              <p style={{ color:'#6B6B8A', fontSize:13, lineHeight:1.7 }}>Free food, community love. For everyone, always.</p>
            </div>
            <div>
              <h4 style={{ color:'#fff', fontWeight:700, fontSize:14, marginBottom:12 }}>Platform</h4>
              {[['/',         'Home'],
                ['/langars',  'Find Langar'],
                ['/map',      'Map View'],
                ['/add',      'Add Langar'],
                ['/donate',   'Donate'],
              ].map(([to, label]) => (
                <Link key={to} to={to} style={{ display:'block', color:'#6B6B8A', fontSize:13, marginBottom:8 }}>{label}</Link>
              ))}
            </div>
            <div>
              <h4 style={{ color:'#fff', fontWeight:700, fontSize:14, marginBottom:12 }}>Info</h4>
              {[
                ['/about',   'About Us'],
                ['/contact', 'Contact'],
                ['/terms',   'Terms & Conditions'],
                ['/volunteer','Volunteer'],
              ].map(([to, label]) => (
                <Link key={to} to={to} style={{ display:'block', color:'#6B6B8A', fontSize:13, marginBottom:8 }}>{label}</Link>
              ))}
            </div>
          </div>
          <div style={{ borderTop:'1px solid #2A2A45', paddingTop:20, textAlign:'center' }}>
            <p style={{ color:'#5C5C7A', fontSize:13 }}>
              ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ, ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਹਿ 🙏
            </p>
            <p style={{ color:'#3A3A5A', fontSize:12, marginTop:6 }}>
              © {new Date().getFullYear()} Guru ka Langar. Made with ❤️ for the community.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
