import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [step,    setStep]    = useState('form'); // form | otp
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name:'', login_type:'phone', email:'', phone:'' });
  const [otp,  setOtp]  = useState('');

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    if (form.login_type === 'phone' && !/^[6-9]\d{9}$/.test(form.phone))
      return toast.error('Enter a valid 10-digit mobile number');
    if (form.login_type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      return toast.error('Enter a valid email address');

    setLoading(true);
    try {
      await axios.post('/api/auth/register', {
        name: form.name.trim(),
        login_type: form.login_type,
        email: form.login_type === 'email' ? form.email : undefined,
        phone: form.login_type === 'phone' ? form.phone : undefined,
      });
      toast.success('OTP sent! Check your ' + form.login_type);
      setStep('otp');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return toast.error('Enter the 6-digit OTP');
    setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/verify-otp', {
        login_type: form.login_type,
        email: form.login_type === 'email' ? form.email : undefined,
        phone: form.login_type === 'phone' ? form.phone : undefined,
        otp,
      });
      await login(data.token, data.user);
      toast.success('Welcome to Guru ka Langar! 🙏');
      navigate('/langars');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  const resendOtp = async () => {
    try {
      await axios.post('/api/auth/send-otp', {
        login_type: form.login_type,
        email: form.login_type === 'email' ? form.email : undefined,
        phone: form.login_type === 'phone' ? form.phone : undefined,
      });
      toast.success('OTP resent!');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to resend'); }
  };

  return (
    <div style={{ minHeight:'calc(100vh - 60px)', display:'flex', alignItems:'center', justifyContent:'center', padding:20, background:'linear-gradient(135deg,#FFF8F0 0%,#FFFAF5 100%)' }}>
      <div className="card" style={{ width:'100%', maxWidth:440, padding:36, animation:'fadeUp .3s ease' }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ fontSize:52, marginBottom:10 }}>🪷</div>
          <h1 style={{ fontSize:24, fontWeight:800, marginBottom:4 }}>
            {step === 'form' ? 'Create Account' : 'Verify OTP'}
          </h1>
          <p style={{ color:'var(--text2)', fontSize:14 }}>
            {step === 'form'
              ? 'Join the community. Free, always.'
              : `Enter the 6-digit OTP sent to your ${form.login_type}`}
          </p>
        </div>

        {step === 'form' ? (
          <form onSubmit={handleRegister}>
            <div style={{ marginBottom:16 }}>
              <label className="label">Full Name *</label>
              <input className="input" placeholder="e.g. Harpreet Singh" value={form.name} onChange={set('name')} required />
            </div>
            <div style={{ marginBottom:16 }}>
              <label className="label">Register with</label>
              <div style={{ display:'flex', gap:8 }}>
                {['phone','email'].map(t => (
                  <button type="button" key={t} onClick={() => setForm(p => ({ ...p, login_type:t }))}
                    style={{ flex:1, padding:'11px 0', borderRadius:12, fontSize:14, fontWeight:600, cursor:'pointer',
                      border:`2px solid ${form.login_type === t ? 'var(--saffron)' : 'var(--border)'}`,
                      background: form.login_type === t ? '#FFF3E8' : '#fff',
                      color: form.login_type === t ? 'var(--saffron)' : 'var(--text2)', transition:'all .15s' }}>
                    {t === 'phone' ? '📱 Mobile' : '📧 Email'}
                  </button>
                ))}
              </div>
            </div>
            {form.login_type === 'phone' ? (
              <div style={{ marginBottom:20 }}>
                <label className="label">Mobile Number *</label>
                <div style={{ display:'flex', gap:8 }}>
                  <div style={{ padding:'12px 14px', background:'var(--cream2)', borderRadius:12, fontSize:14, color:'var(--text2)', border:'2px solid var(--border)', whiteSpace:'nowrap' }}>🇮🇳 +91</div>
                  <input className="input" type="tel" placeholder="9876543210" maxLength={10}
                    value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value.replace(/\D/g,'') }))} />
                </div>
              </div>
            ) : (
              <div style={{ marginBottom:20 }}>
                <label className="label">Email Address *</label>
                <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
              </div>
            )}
            <button type="submit" className="btn-primary" disabled={loading} style={{ width:'100%', padding:14, fontSize:16 }}>
              {loading ? '⏳ Creating...' : 'Create Account & Get OTP →'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <div style={{ marginBottom:24 }}>
              <label className="label">6-Digit OTP</label>
              <input className="input" type="text" inputMode="numeric" placeholder="123456" maxLength={6}
                value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g,''))}
                style={{ textAlign:'center', fontSize:28, fontWeight:800, letterSpacing:8 }} />
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ width:'100%', padding:14, fontSize:16 }}>
              {loading ? '⏳ Verifying...' : '✅ Verify & Login'}
            </button>
            <div style={{ textAlign:'center', marginTop:16, fontSize:13, color:'var(--text2)' }}>
              Didn't receive?{' '}
              <button type="button" onClick={resendOtp} style={{ background:'none', border:'none', color:'var(--saffron)', fontWeight:700, fontSize:13 }}>Resend OTP</button>
            </div>
            <div style={{ textAlign:'center', marginTop:8 }}>
              <button type="button" onClick={() => setStep('form')} style={{ background:'none', border:'none', color:'var(--text3)', fontSize:13 }}>← Change details</button>
            </div>
          </form>
        )}

        <div style={{ marginTop:20, padding:'14px 16px', background:'var(--cream2)', borderRadius:12, fontSize:13, color:'var(--text2)', textAlign:'center', lineHeight:1.6 }}>
          🔒 Your info is safe. We never share it.
        </div>

        <p style={{ textAlign:'center', marginTop:16, fontSize:14, color:'var(--text2)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color:'var(--saffron)', fontWeight:700 }}>Login</Link>
        </p>
      </div>
    </div>
  );
}
