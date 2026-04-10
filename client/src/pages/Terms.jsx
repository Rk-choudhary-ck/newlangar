import { Link } from 'react-router-dom';

const Section = ({ title, children }) => (
  <div style={{ marginBottom:32 }}>
    <h2 style={{ fontSize:18, fontWeight:800, marginBottom:12, paddingBottom:8, borderBottom:'2px solid var(--cream2)' }}>{title}</h2>
    <div style={{ fontSize:14, color:'var(--text2)', lineHeight:1.8 }}>{children}</div>
  </div>
);

export default function Terms() {
  return (
    <div style={{ maxWidth:800, margin:'0 auto', padding:'30px 16px' }}>
      <div style={{ textAlign:'center', marginBottom:40 }}>
        <div style={{ fontSize:48, marginBottom:12 }}>📄</div>
        <h1 style={{ fontSize:'clamp(22px,4vw,32px)', fontWeight:800, marginBottom:8 }}>Terms & Conditions</h1>
        <p style={{ color:'var(--text3)', fontSize:13 }}>Last updated: {new Date().toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' })}</p>
      </div>

      <div className="card" style={{ padding:'clamp(24px,4vw,40px)' }}>
        <div style={{ padding:'14px 18px', background:'#FFF3E8', borderRadius:12, marginBottom:28, fontSize:14, color:'var(--saffron)', fontWeight:600 }}>
          ⚠️ Please read these terms carefully before using Guru ka Langar. By using the platform, you agree to these terms.
        </div>

        <Section title="1. About the Platform">
          <p>Guru ka Langar ("the Platform") is a community-powered directory of free langars (community meals) across India. We do not serve food directly — we connect people with organizations and individuals who offer free meals.</p>
          <p style={{ marginTop:10 }}>The Platform is provided free of charge and is intended solely for connecting people with free food resources.</p>
        </Section>

        <Section title="2. User Accounts">
          <p><strong>Eligibility:</strong> You must be 13 years or older to use the Platform.</p>
          <p style={{ marginTop:8 }}><strong>Accuracy:</strong> You agree to provide accurate information when registering. Fake accounts are strictly prohibited.</p>
          <p style={{ marginTop:8 }}><strong>Security:</strong> You are responsible for your account security. Do not share your OTP with anyone.</p>
          <p style={{ marginTop:8 }}><strong>One account:</strong> Creating multiple accounts to circumvent restrictions is prohibited and will result in permanent bans.</p>
        </Section>

        <Section title="3. Posting Langars">
          <p>You may add langar listings only if:</p>
          <ul style={{ paddingLeft:20, marginTop:8 }}>
            <li style={{ marginBottom:6 }}>The langar actually exists and is genuinely free</li>
            <li style={{ marginBottom:6 }}>You have accurate information about its location and timings</li>
            <li style={{ marginBottom:6 }}>You are not posting on behalf of a commercial food business</li>
            <li style={{ marginBottom:6 }}>The photo uploaded is genuine and was taken at the actual langar</li>
          </ul>
          <p style={{ marginTop:10 }}><strong>Consequences of fake listings:</strong> 1st offense = warning, 2nd = 7-day ban, 3rd = permanent ban. We take food fraud very seriously.</p>
        </Section>

        <Section title="4. Community Standards">
          <p>All users must:</p>
          <ul style={{ paddingLeft:20, marginTop:8 }}>
            <li style={{ marginBottom:6 }}>Treat others with respect in comments and feedback</li>
            <li style={{ marginBottom:6 }}>Not post hate speech, discrimination, or offensive content</li>
            <li style={{ marginBottom:6 }}>Not use the platform for commercial promotion or spam</li>
            <li style={{ marginBottom:6 }}>Report genuine issues only — misuse of reporting will result in penalties</li>
          </ul>
        </Section>

        <Section title="5. Privacy & Data">
          <p>We collect minimal data: your name, phone/email, and langar submissions. We do not sell your data to any third party.</p>
          <p style={{ marginTop:8 }}>Location data is used only to show nearby langars and is not stored permanently. You can delete your account at any time by contacting us.</p>
          <p style={{ marginTop:8 }}>OTP messages may be sent via third-party SMS services. Standard messaging rates may apply.</p>
        </Section>

        <Section title="6. Accuracy Disclaimer">
          <p>While we strive for accuracy, we cannot guarantee that all listed langars are currently active. Langars may change timings, close, or move without notice. Always verify before travelling a long distance.</p>
          <p style={{ marginTop:8 }}>The Platform is not responsible for any inconvenience caused by inaccurate langar information.</p>
        </Section>

        <Section title="7. Donations">
          <p>Donations to Guru ka Langar go toward platform maintenance, server costs, and growth. Donations are voluntary and non-refundable. We are not a registered charity — donations are not eligible for tax deduction unless stated otherwise.</p>
        </Section>

        <Section title="8. Intellectual Property">
          <p>All content on the Platform, including the logo, design, and code, is owned by Guru ka Langar. User-submitted content (langar photos, descriptions) remains the property of the submitter, but you grant us a license to display it on the Platform.</p>
        </Section>

        <Section title="9. Termination">
          <p>We reserve the right to suspend or permanently ban accounts that violate these terms. Users who are banned for legitimate violations will not receive refunds of any donations made.</p>
        </Section>

        <Section title="10. Changes to Terms">
          <p>We may update these terms at any time. Continued use of the Platform after changes constitutes acceptance of the new terms. Major changes will be announced in the app.</p>
        </Section>

        <Section title="11. Contact">
          <p>For questions about these terms, contact us at: <a href="mailto:legal@gurukalangar.org" style={{ color:'var(--saffron)', fontWeight:700 }}>legal@gurukalangar.org</a></p>
        </Section>
      </div>

      <div style={{ textAlign:'center', marginTop:24, display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
        <Link to="/" className="btn-ghost">← Back to Home</Link>
        <Link to="/contact" className="btn-primary">Contact Us</Link>
      </div>
    </div>
  );
}
