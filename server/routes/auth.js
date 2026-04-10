const express   = require('express');
const router    = express.Router();
const jwt       = require('jsonwebtoken');
const { queryOne, execute } = require('../db');
const { generateOTP, sendEmailOTP, sendSmsOTP } = require('../config/otp');
const authMiddleware = require('../middleware/auth');

const OTP_EXPIRY_MINS = 10;

const makeToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });

const safeUser = (u) => ({
  id:         u.id,
  name:       u.name,
  email:      u.email,
  phone:      u.phone,
  login_type: u.login_type,
  trust_score: u.trust_score,
  account_status: u.account_status,
  org_verified: u.org_verified,
  is_volunteer: u.is_volunteer,
  lang_pref: u.lang_pref,
});

const checkRateLimit = async (identifier) => {
  const row = await queryOne(
    `SELECT attempt_count, window_start FROM otp_attempts
     WHERE identifier = ? AND window_start > DATE_SUB(NOW(), INTERVAL 1 HOUR)`,
    [identifier]
  );
  if (row && row.attempt_count >= 5) return false;
  if (row) {
    await execute('UPDATE otp_attempts SET attempt_count = attempt_count + 1 WHERE identifier = ?', [identifier]);
  } else {
    await execute('INSERT INTO otp_attempts (id, identifier) VALUES (UUID(), ?)', [identifier]);
  }
  return true;
};

// ============================================================
// POST /api/auth/register
// Now returns token + user immediately (auto-login after OTP verify)
// ============================================================
router.post('/register', async (req, res) => {
  try {
    const { name, login_type, email, phone } = req.body;

    if (!name?.trim()) return res.status(400).json({ error: 'Name is required' });
    if (!['email', 'phone'].includes(login_type))
      return res.status(400).json({ error: 'login_type must be email or phone' });
    if (login_type === 'email' && !email)
      return res.status(400).json({ error: 'Email is required' });
    if (login_type === 'phone' && !phone)
      return res.status(400).json({ error: 'Phone is required' });
    if (login_type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res.status(400).json({ error: 'Invalid email address' });
    if (login_type === 'phone' && !/^[6-9]\d{9}$/.test(phone))
      return res.status(400).json({ error: 'Invalid 10-digit Indian mobile number' });

    const field = login_type === 'email' ? 'email' : 'phone';
    const value = login_type === 'email' ? email : phone;
    const existing = await queryOne(`SELECT id FROM users WHERE ${field} = ?`, [value]);
    if (existing)
      return res.status(409).json({ error: `An account with this ${login_type} already exists. Please login.` });

    // Create user
    await execute(
      `INSERT INTO users (id, name, email, phone, login_type, otp_verified)
       VALUES (UUID(), ?, ?, ?, ?, 0)`,
      [name.trim(), email || null, phone || null, login_type]
    );

    // Auto send OTP
    const allowed = await checkRateLimit(value);
    if (allowed) {
      const otp       = generateOTP();
      const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINS * 60 * 1000);
      const newUser   = await queryOne(`SELECT id FROM users WHERE ${field} = ?`, [value]);
      await execute('UPDATE users SET otp_code = ?, otp_expires_at = ? WHERE id = ?', [otp, expiresAt, newUser.id]);
      if (login_type === 'email') await sendEmailOTP(value, otp).catch(() => {});
      else await sendSmsOTP(value, otp).catch(() => {});
    }

    res.status(201).json({ success: true, message: 'Account created! OTP sent. Please verify to login.' });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/send-otp
router.post('/send-otp', async (req, res) => {
  try {
    const { login_type, email, phone } = req.body;
    if (!['email', 'phone'].includes(login_type))
      return res.status(400).json({ error: 'login_type must be email or phone' });

    const identifier = login_type === 'email' ? email : phone;
    if (!identifier) return res.status(400).json({ error: `${login_type} is required` });

    const field = login_type === 'email' ? 'email' : 'phone';
    const user  = await queryOne(`SELECT id, account_status FROM users WHERE ${field} = ?`, [identifier]);
    if (!user) return res.status(404).json({ error: 'No account found. Please register first.' });
    if (user.account_status === 'banned')
      return res.status(403).json({ error: 'Account is permanently banned.' });

    const allowed = await checkRateLimit(identifier);
    if (!allowed) return res.status(429).json({ error: 'Too many OTP requests. Try again in 1 hour.' });

    const otp       = generateOTP();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINS * 60 * 1000);
    await execute('UPDATE users SET otp_code = ?, otp_expires_at = ? WHERE id = ?', [otp, expiresAt, user.id]);

    if (login_type === 'email') await sendEmailOTP(identifier, otp);
    else await sendSmsOTP(identifier, otp);

    res.json({ success: true, message: `OTP sent to your ${login_type}` });
  } catch (err) {
    console.error('Send OTP error:', err);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// POST /api/auth/verify-otp  — login + auto-login after register
router.post('/verify-otp', async (req, res) => {
  try {
    const { login_type, email, phone, otp } = req.body;
    if (!otp || otp.length !== 6) return res.status(400).json({ error: 'Enter the 6-digit OTP' });

    const field      = login_type === 'email' ? 'email' : 'phone';
    const identifier = login_type === 'email' ? email   : phone;
    if (!identifier) return res.status(400).json({ error: `${login_type} is required` });

    const user = await queryOne(
      `SELECT id, name, email, phone, login_type, otp_code, otp_expires_at,
              account_status, trust_score, org_verified, is_volunteer, lang_pref
       FROM users WHERE ${field} = ?`,
      [identifier]
    );

    if (!user) return res.status(404).json({ error: 'Account not found' });
    if (user.account_status === 'banned') return res.status(403).json({ error: 'Account is permanently banned' });
    if (user.otp_code !== otp) return res.status(400).json({ error: 'Incorrect OTP' });
    if (new Date() > new Date(user.otp_expires_at)) return res.status(400).json({ error: 'OTP has expired. Request a new one.' });

    await execute('UPDATE users SET otp_verified = 1, otp_code = NULL, otp_expires_at = NULL WHERE id = ?', [user.id]);

    const token = makeToken(user.id);
    // Return full user + token — frontend auto-logs in
    res.json({ success: true, token, user: safeUser(user) });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
