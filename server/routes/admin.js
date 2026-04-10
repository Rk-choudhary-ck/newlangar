// Admin panel routes
const express  = require('express');
const router   = express.Router();
const jwt      = require('jsonwebtoken');
const bcrypt   = require('bcryptjs');
const { queryOne, queryAll, execute } = require('../db');

// ── Admin auth middleware ─────────────────────────────────
const adminAuth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET);
    if (!payload.admin) return res.status(403).json({ error: 'Not an admin token' });
    req.admin = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid admin token' });
  }
};

// ── Admin login ────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await queryOne('SELECT * FROM admins WHERE username = ?', [username]);
    if (!admin) return res.status(401).json({ error: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign(
      { admin: true, username },
      process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── Dashboard stats ────────────────────────────────────────
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const [users, langars, pending, reports, volunteers] = await Promise.all([
      queryOne('SELECT COUNT(*) AS cnt FROM users'),
      queryOne("SELECT COUNT(*) AS cnt FROM langars WHERE status = 'approved'"),
      queryOne("SELECT COUNT(*) AS cnt FROM langars WHERE status = 'pending'"),
      queryOne('SELECT COUNT(*) AS cnt FROM flagged_reports WHERE resolved = 0'),
      queryOne('SELECT COUNT(*) AS cnt FROM volunteers'),
    ]);
    res.json({
      total_users:       users.cnt,
      approved_langars:  langars.cnt,
      pending_langars:   pending.cnt,
      open_reports:      reports.cnt,
      volunteers:        volunteers.cnt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── User moderation ────────────────────────────────────────
router.get('/users', adminAuth, async (req, res) => {
  try {
    const rows = await queryAll(
      `SELECT id, name, email, phone, account_status, trust_score,
              fake_strike, org_verified, is_volunteer, created_at
       FROM users ORDER BY created_at DESC LIMIT 100`
    );
    res.json({ users: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/users/:id/action', adminAuth, async (req, res) => {
  try {
    const { action } = req.body; // warn | temp_ban | ban | unban | verify_org
    const { id } = req.params;
    if (action === 'warn') {
      await execute(
        "UPDATE users SET account_status='warned', warning_count=warning_count+1 WHERE id=?", [id]
      );
    } else if (action === 'temp_ban') {
      const until = new Date(Date.now() + 7*24*3600*1000);
      await execute(
        "UPDATE users SET account_status='temp_banned', ban_until=? WHERE id=?", [until, id]
      );
    } else if (action === 'ban') {
      await execute("UPDATE users SET account_status='banned' WHERE id=?", [id]);
    } else if (action === 'unban') {
      await execute("UPDATE users SET account_status='active', ban_until=NULL, fake_strike=0 WHERE id=?", [id]);
    } else if (action === 'verify_org') {
      await execute("UPDATE users SET org_verified=1 WHERE id=?", [id]);
    } else {
      return res.status(400).json({ error: 'Unknown action' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── Langar moderation ─────────────────────────────────────
router.get('/langars/pending', adminAuth, async (req, res) => {
  try {
    const rows = await queryAll(
      `SELECT l.*, u.name AS posted_by, u.trust_score, u.org_verified
       FROM langars l JOIN users u ON l.user_id = u.id
       WHERE l.status = 'pending'
       ORDER BY l.created_at DESC LIMIT 50`
    );
    res.json({ langars: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/langars/:id/approve', adminAuth, async (req, res) => {
  try {
    await execute("UPDATE langars SET status='approved' WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/langars/:id/reject', adminAuth, async (req, res) => {
  try {
    await execute("UPDATE langars SET status='rejected' WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── Flagged reports ────────────────────────────────────────
router.get('/reports', adminAuth, async (req, res) => {
  try {
    const rows = await queryAll(
      `SELECT f.*, u.name AS reporter_name
       FROM flagged_reports f JOIN users u ON f.reporter_id = u.id
       WHERE f.resolved = 0
       ORDER BY f.created_at DESC LIMIT 50`
    );
    res.json({ reports: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/reports/:id/resolve', adminAuth, async (req, res) => {
  try {
    await execute('UPDATE flagged_reports SET resolved = 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
