// Community routes: volunteers, notifications, flagged reports
const express = require('express');
const router  = express.Router();
const { queryOne, queryAll, execute } = require('../db');
const authMiddleware = require('../middleware/auth');

// ── Volunteer registration ────────────────────────────────
router.post('/volunteer', authMiddleware, async (req, res) => {
  try {
    const { skills, availability, area } = req.body;
    const existing = await queryOne('SELECT id FROM volunteers WHERE user_id = ?', [req.user.id]);
    if (existing) return res.status(409).json({ error: 'Already registered as volunteer' });
    await execute(
      'INSERT INTO volunteers (id, user_id, skills, availability, area) VALUES (UUID(), ?, ?, ?, ?)',
      [req.user.id, skills || null, availability || null, area || null]
    );
    await execute('UPDATE users SET is_volunteer = 1 WHERE id = ?', [req.user.id]);
    res.status(201).json({ success: true, message: 'Volunteer registration submitted!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── Notifications ─────────────────────────────────────────
router.get('/notifications', authMiddleware, async (req, res) => {
  try {
    const rows = await queryAll(
      `SELECT id, type, title, body, langar_id, is_read, created_at
       FROM notifications WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 30`,
      [req.user.id]
    );
    res.json({ notifications: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/notifications/read-all', authMiddleware, async (req, res) => {
  try {
    await execute('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── Flag / report content ─────────────────────────────────
router.post('/flag', authMiddleware, async (req, res) => {
  try {
    const { entity_type, entity_id, reason } = req.body;
    if (!['langar','comment','user'].includes(entity_type))
      return res.status(400).json({ error: 'Invalid entity_type' });
    await execute(
      'INSERT INTO flagged_reports (id, reporter_id, entity_type, entity_id, reason) VALUES (UUID(), ?, ?, ?, ?)',
      [req.user.id, entity_type, entity_id, reason || null]
    );
    if (entity_type === 'comment') {
      await execute('UPDATE comments SET is_flagged = 1 WHERE id = ?', [entity_id]);
    }
    res.status(201).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── Language preference ───────────────────────────────────
router.post('/lang', authMiddleware, async (req, res) => {
  try {
    const { lang } = req.body;
    if (!['en','hi','pa'].includes(lang))
      return res.status(400).json({ error: 'Supported: en, hi, pa' });
    await execute('UPDATE users SET lang_pref = ? WHERE id = ?', [lang, req.user.id]);
    res.json({ success: true, lang });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── Trust score (public profile) ──────────────────────────
router.get('/user/:id/trust', async (req, res) => {
  try {
    const user = await queryOne(
      'SELECT id, name, trust_score, org_verified, org_name, is_volunteer FROM users WHERE id = ?',
      [req.params.id]
    );
    if (!user) return res.status(404).json({ error: 'Not found' });
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
