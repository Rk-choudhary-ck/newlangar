import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);
const API = '/api';

// ── Google Translate helpers ───────────────────────────────
const LANG_COOKIE_NAME = 'googtrans';

function setGoogleTranslateCookie(langCode) {
  // Remove existing cookie first
  document.cookie = `${LANG_COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  document.cookie = `${LANG_COOKIE_NAME}=; path=/; domain=.${window.location.hostname}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;

  if (langCode === 'en') return; // English = no translation cookie

  const val = `/en/${langCode}`;
  document.cookie = `${LANG_COOKIE_NAME}=${val}; path=/`;
  document.cookie = `${LANG_COOKIE_NAME}=${val}; path=/; domain=.${window.location.hostname}`;
}

function applyGoogleTranslate(langCode) {
  setGoogleTranslateCookie(langCode);

  if (langCode === 'en') {
    // Restore original: clear and reload
    window.location.reload();
    return;
  }

  // Try to trigger the hidden select element
  const tryTrigger = (attempts = 0) => {
    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = langCode;
      select.dispatchEvent(new Event('change'));
    } else if (attempts < 20) {
      setTimeout(() => tryTrigger(attempts + 1), 300);
    } else {
      // Fallback: reload with cookie set (Google Translate picks it up on load)
      window.location.reload();
    }
  };
  tryTrigger();
}

// ──────────────────────────────────────────────────────────

export const AuthProvider = ({ children }) => {
  const [user,       setUser]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [notifCount, setNotifCount] = useState(0);
  // lang stored in localStorage for persistence across sessions
  const [lang, setLang] = useState(() => localStorage.getItem('gkl_lang') || 'en');

  const fetchNotifCount = async (token) => {
    try {
      const { data } = await axios.get(`${API}/community/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifCount(data.notifications.filter(n => !n.is_read).length);
    } catch {}
  };

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) { setLoading(false); return; }
    try {
      const { data } = await axios.get(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(data.user);
      fetchNotifCount(token);
    } catch { localStorage.removeItem('token'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchMe(); }, [fetchMe]);

  // Apply saved language on initial load (Google Translate picks up the cookie automatically)
  useEffect(() => {
    const savedLang = localStorage.getItem('gkl_lang') || 'en';
    if (savedLang !== 'en') {
      setGoogleTranslateCookie(savedLang);
      // Let Google Translate pick it up from cookie on page load
      // (it auto-applies if cookie is set before the widget initialises)
    }
  }, []);

  const login = async (token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
    await fetchNotifCount(token);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setNotifCount(0);
  };

  const changeLang = (newLang) => {
    setLang(newLang);
    localStorage.setItem('gkl_lang', newLang);

    // Save to DB if logged in (fire and forget)
    const token = localStorage.getItem('token');
    if (token) {
      axios.post(`${API}/community/lang`, { lang: newLang }, {
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }

    // Apply Google Translate
    applyGoogleTranslate(newLang);
  };

  return (
    <AuthContext.Provider value={{
      user, isLoggedIn: !!user, loading,
      login, logout, refetch: fetchMe,
      notifCount, setNotifCount,
      lang, changeLang,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
