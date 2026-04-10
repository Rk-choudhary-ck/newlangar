import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';

// ── Google Translate trigger helper ───────────────────────
// Programmatically change the Google Translate language
function triggerGoogleTranslate(langCode) {
  const select = document.querySelector('.goog-te-combo');
  if (!select) return;
  select.value = langCode;
  select.dispatchEvent(new Event('change'));
}

// Map our lang codes to Google Translate lang codes
const LANG_TO_GT = { en: 'en', hi: 'hi', pa: 'pa' };

const LANG_LABELS = [
  { code: 'en', label: 'EN', full: 'English' },
  { code: 'hi', label: 'HI', full: 'हिंदी' },
  { code: 'pa', label: 'PA', full: 'ਪੰਜਾਬੀ' },
];

export default function Navbar() {
  const { isLoggedIn, logout, notifCount, lang, changeLang } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); setMenuOpen(false); };
  const isActive = (p) => location.pathname === p || location.pathname.startsWith(p + '/');
  const close = () => setMenuOpen(false);

  // When lang changes, trigger Google Translate
  const handleLangChange = (code) => {
    changeLang(code);
    const gtCode = LANG_TO_GT[code];
    if (gtCode === 'en') {
      // Restore original — click the Google Translate "Show Original" if translated
      const restore = document.querySelector('.goog-te-gadget-simple') ||
                      document.querySelector('#\\:1\\.restore');
      // Easiest: set cookie to blank and reload
      document.cookie = 'googtrans=; path=/; domain=.' + location.hostname + '; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      document.cookie = 'googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      window.location.reload();
    } else {
      // Set cookie and trigger
      document.cookie = `googtrans=/en/${gtCode}`;
      document.cookie = `googtrans=/en/${gtCode}; domain=.${location.hostname}`;
      triggerGoogleTranslate(gtCode);
    }
    setMenuOpen(false);
  };

  const navLink = (to, label) => (
    <Link to={to} onClick={close} style={{
      color: isActive(to) ? 'var(--saffron)' : 'var(--text2)',
      fontWeight: isActive(to) ? 700 : 500,
      fontSize: 14, padding: '6px 2px',
      borderBottom: `2px solid ${isActive(to) ? 'var(--saffron)' : 'transparent'}`,
      transition: 'all .15s', whiteSpace: 'nowrap',
    }}>{label}</Link>
  );

  // Language picker component (shared)
  const LangPicker = ({ compact = false }) => (
    <div style={{ display: 'flex', flexDirection: compact ? 'row' : 'row', gap: compact ? 4 : 8 }}>
      {LANG_LABELS.map(({ code, label, full }) => (
        <button key={code} onClick={() => handleLangChange(code)} style={{
          background: lang === code ? 'var(--saffron)' : 'transparent',
          color: lang === code ? '#fff' : 'var(--text3)',
          border: `1.5px solid ${lang === code ? 'var(--saffron)' : 'var(--border)'}`,
          borderRadius: 8,
          padding: compact ? '4px 8px' : '8px 12px',
          fontSize: compact ? 11 : 13,
          fontWeight: 700,
          cursor: 'pointer',
          transition: 'all .15s',
          flex: compact ? 'none' : 1,
        }}>
          {compact ? label : full}
        </button>
      ))}
    </div>
  );

  return (
    <>
      {/* ── DESKTOP NAV ─────────────────────────────────── */}
      <nav className="desktop-nav" style={{
        background: '#fff',
        borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 2px 12px rgba(0,0,0,.05)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', height: 60, gap: 24 }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '0 0 auto' }}>
            <span style={{ fontSize: 26 }}>🪷</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.1, color: 'var(--text1)' }}>Guru ka Langar</div>
              <div style={{ fontSize: 10, color: 'var(--saffron)', fontWeight: 600 }}>ਗੁਰੂ ਕਾ ਲੰਗਰ</div>
            </div>
          </Link>

          {/* Nav links */}
          <div style={{ display: 'flex', gap: 18, alignItems: 'center', flex: 1 }}>
            {navLink('/langars', '🍽️ Find Langar')}
            {navLink('/map', '🗺️ Map')}
            {isLoggedIn && navLink('/add', '+ Add')}
            {isLoggedIn && navLink('/my-langars', 'My Langars')}
            {navLink('/donate', '💛 Donate')}
            {navLink('/about', 'About')}
          </div>

          {/* Google Translate + Lang switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Hidden Google Translate widget — we trigger it via our buttons */}
            <div id="google_translate_element" style={{ display: 'none' }} />
            <LangPicker compact />
          </div>

          {/* Auth */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
            {isLoggedIn ? (
              <>
                <Link to="/profile" style={{ position: 'relative', fontSize: 22, lineHeight: 1 }}>
                  👤
                  {notifCount > 0 && (
                    <span style={{ position: 'absolute', top: -4, right: -6, background: '#EF4444', color: '#fff', borderRadius: '50%', fontSize: 9, fontWeight: 800, width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {notifCount > 9 ? '9+' : notifCount}
                    </span>
                  )}
                </Link>
                <button onClick={handleLogout} className="btn-ghost" style={{ fontSize: 13, padding: '7px 14px' }}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost" style={{ fontSize: 13, padding: '7px 14px' }}>Login</Link>
                <Link to="/register" className="btn-primary" style={{ fontSize: 13, padding: '7px 16px' }}>Register</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── MOBILE TOP BAR ──────────────────────────────── */}
      <nav className="mobile-topbar" style={{
        background: '#fff', borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 2px 12px rgba(0,0,0,.05)',
        padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 22 }}>🪷</span>
          <span style={{ fontWeight: 800, fontSize: 15, color: 'var(--text1)' }}>Guru ka Langar</span>
        </Link>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {isLoggedIn ? (
            <Link to="/profile" style={{ position: 'relative', fontSize: 22, lineHeight: 1 }}>
              👤
              {notifCount > 0 && (
                <span style={{ position: 'absolute', top: -4, right: -6, background: '#EF4444', color: '#fff', borderRadius: '50%', fontSize: 9, fontWeight: 800, width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {notifCount > 9 ? '9+' : notifCount}
                </span>
              )}
            </Link>
          ) : (
            <Link to="/login" className="btn-primary" style={{ fontSize: 12, padding: '7px 14px' }}>Login</Link>
          )}
          <button onClick={() => setMenuOpen(o => !o)} style={{ background: 'none', border: 'none', fontSize: 24, lineHeight: 1, color: 'var(--text1)' }}>
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* ── MOBILE DRAWER ───────────────────────────────── */}
      {menuOpen && (
        <div
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,.5)', zIndex: 150 }}
          onClick={close}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position: 'absolute', top: 0, right: 0, width: 290, height: '100%',
              background: '#fff', boxShadow: '-8px 0 32px rgba(0,0,0,.15)',
              display: 'flex', flexDirection: 'column',
              animation: 'slideIn .2s ease',
            }}
          >
            {/* Drawer header */}
            <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 24 }}>🪷</span>
              <div>
                <div style={{ fontWeight: 800, fontSize: 15 }}>Guru ka Langar</div>
                <div style={{ fontSize: 11, color: 'var(--saffron)' }}>ਗੁਰੂ ਕਾ ਲੰਗਰ</div>
              </div>
            </div>

            {/* Nav links */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
              {[
                ['/langars', '🍽️', 'Find Langar'],
                ['/map', '🗺️', 'Map View'],
                ...(isLoggedIn ? [
                  ['/add', '➕', 'Add Langar'],
                  ['/my-langars', '📋', 'My Langars'],
                  ['/verify', '✅', 'Verify'],
                ] : []),
                ['/donate', '💛', 'Donate'],
                ['/volunteer', '🤝', 'Volunteer'],
                ['/about', 'ℹ️', 'About Us'],
                ['/contact', '📞', 'Contact'],
                ['/terms', '📄', 'Terms & Conditions'],
              ].map(([to, icon, label]) => (
                <Link key={to} to={to} onClick={close} style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '13px 20px',
                  color: isActive(to) ? 'var(--saffron)' : 'var(--text1)',
                  fontWeight: isActive(to) ? 700 : 500, fontSize: 15,
                  background: isActive(to) ? '#FFF3E8' : 'transparent',
                  borderLeft: `3px solid ${isActive(to) ? 'var(--saffron)' : 'transparent'}`,
                  transition: 'all .15s',
                }}>
                  <span style={{ fontSize: 18, width: 24 }}>{icon}</span> {label}
                </Link>
              ))}
            </div>

            {/* Language picker in drawer */}
            <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', marginBottom: 10, letterSpacing: 1 }}>🌐 TRANSLATE PAGE</div>
              <LangPicker />
              <p style={{ fontSize: 11, color: 'var(--text3)', marginTop: 8, lineHeight: 1.5 }}>
                Powered by Google Translate
              </p>
            </div>

            {/* Auth buttons */}
            {isLoggedIn ? (
              <div style={{ padding: '0 20px 20px' }}>
                <button onClick={handleLogout} className="btn-ghost" style={{ width: '100%', justifyContent: 'center' }}>Logout</button>
              </div>
            ) : (
              <div style={{ padding: '0 20px 20px', display: 'flex', gap: 8 }}>
                <Link to="/login" onClick={close} className="btn-ghost" style={{ flex: 1, justifyContent: 'center' }}>Login</Link>
                <Link to="/register" onClick={close} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Register</Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── MOBILE BOTTOM NAV ───────────────────────────── */}
      <nav className="mobile-nav">
        {[
          ['/langars',  '🍽️', 'Langars'],
          ['/map',      '🗺️', 'Map'],
          ...(isLoggedIn ? [['/add', '➕', 'Add']] : [['/register', '👤', 'Join']]),
          ['/donate',   '💛', 'Donate'],
          [isLoggedIn ? '/profile' : '/login', isLoggedIn ? '👤' : '🔑', isLoggedIn ? 'Profile' : 'Login'],
        ].map(([to, icon, label]) => (
          <Link key={to} to={to} style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
            padding: '6px 0', color: isActive(to) ? 'var(--saffron)' : 'var(--text3)',
            fontSize: 10, fontWeight: isActive(to) ? 700 : 500, transition: 'color .15s',
          }}>
            <span style={{ fontSize: 22 }}>{icon}</span>
            {label}
          </Link>
        ))}
      </nav>

      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
    </>
  );
}
