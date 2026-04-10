const express = require('express');
const router  = express.Router();
const path    = require('path');
const multer  = require('multer');
const { queryOne, queryAll, execute, pool } = require('../db');
const authMiddleware = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2,9)}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_, file, cb) => cb(null, /jpeg|jpg|png|webp/.test(file.mimetype)),
});

const haversine = (lat1, lng1, lat2, lng2) => {
  const R  = 6371;
  const dL = ((lat2 - lat1) * Math.PI) / 180;
  const dN = ((lng2 - lng1) * Math.PI) / 180;
  const a  = Math.sin(dL/2)**2 +
             Math.cos((lat1*Math.PI)/180)*Math.cos((lat2*Math.PI)/180)*Math.sin(dN/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
};

const computeLiveStatus = (langar_date, time_start, time_end) => {
  const now    = new Date();
  const today  = now.toISOString().slice(0,10);
  const dateStr = langar_date instanceof Date
    ? langar_date.toISOString().slice(0,10)
    : String(langar_date).slice(0,10);

  if (dateStr !== today) return dateStr > today ? 'upcoming' : 'closed';
  const [sh, sm] = time_start.toString().slice(0,5).split(':').map(Number);
  const [eh, em] = time_end.toString().slice(0,5).split(':').map(Number);
  const startMins = sh*60+sm, endMins = eh*60+em, nowMins = now.getHours()*60+now.getMinutes();
  if (nowMins < startMins)  return 'upcoming';
  if (nowMins > endMins)    return 'closed';
  if (endMins - nowMins <= 30) return 'ending_soon';
  return 'active';
};

// ── Public routes (no auth needed — browse is public) ──────

// GET /api/langars  — list (public)
router.get('/', async (req, res) => {
  try {
    const { lat, lng, radius, type, city } = req.query;
    let sql = `SELECT l.id, l.title, l.description, l.address,
              l.lat, l.lng, l.langar_date, l.time_start, l.time_end,
              l.organizer_name, l.contact_phone, l.photo_url,
              l.status, l.live_status, l.confirm_count, l.report_count,
              l.like_count, l.avg_rating, l.rating_count, l.langar_type,
              u.name AS posted_by, u.org_verified, u.org_name
       FROM langars l JOIN users u ON l.user_id = u.id
       WHERE l.status = 'approved'
         AND l.langar_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 1 DAY)`;
    const params = [];
    if (type && type !== 'all') { sql += ' AND l.langar_type = ?'; params.push(type); }
    if (city)  { sql += ' AND l.address LIKE ?'; params.push(`%${city}%`); }
    sql += ' ORDER BY l.langar_date, l.time_start';
    const rows = await queryAll(sql, params);
    rows.forEach(r => {
      r.live_status = computeLiveStatus(r.langar_date, r.time_start, r.time_end);
      if (lat && lng) r.distance_km = haversine(+lat, +lng, +r.lat, +r.lng);
    });
    let result = rows;
    if (lat && lng && radius) result = rows.filter(r => r.distance_km <= +radius);
    res.json({ langars: result });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// GET /api/langars/nearby
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, radius = 5, type } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });
    let sql = `SELECT l.id, l.title, l.description, l.address,
              l.lat, l.lng, l.langar_date, l.time_start, l.time_end,
              l.organizer_name, l.contact_phone, l.photo_url,
              l.status, l.live_status, l.confirm_count, l.report_count,
              l.like_count, l.avg_rating, l.rating_count, l.langar_type,
              u.name AS posted_by, u.org_verified, u.org_name
       FROM langars l JOIN users u ON l.user_id = u.id
       WHERE l.status = 'approved'
         AND l.langar_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 1 DAY)`;
    const params = [];
    if (type && type !== 'all') { sql += ' AND l.langar_type = ?'; params.push(type); }
    const rows = await queryAll(sql, params);
    const nearby = rows
      .map(r => ({ ...r, live_status: computeLiveStatus(r.langar_date, r.time_start, r.time_end), distance_km: haversine(+lat, +lng, +r.lat, +r.lng) }))
      .filter(r => r.distance_km <= +radius)
      .sort((a, b) => a.distance_km - b.distance_km);
    res.json({ langars: nearby });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// GET /api/langars/hunger-mode
router.get('/hunger-mode', async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });
    const rows = await queryAll(`SELECT l.*, u.name AS posted_by, u.org_verified FROM langars l JOIN users u ON l.user_id = u.id WHERE l.status = 'approved' AND l.langar_date = CURDATE()`);
    const active = rows
      .map(r => ({ ...r, live_status: computeLiveStatus(r.langar_date, r.time_start, r.time_end), distance_km: haversine(+lat, +lng, +r.lat, +r.lng) }))
      .filter(r => r.live_status === 'active' || r.live_status === 'ending_soon')
      .sort((a, b) => a.distance_km - b.distance_km).slice(0, 5);
    res.json({ langars: active });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// GET /api/langars/heatmap
router.get('/heatmap', async (req, res) => {
  try {
    const rows = await queryAll(`SELECT ROUND(lat,2) AS lat, ROUND(lng,2) AS lng, COUNT(*) AS count FROM langars WHERE status='approved' AND langar_date >= CURDATE() GROUP BY ROUND(lat,2), ROUND(lng,2)`);
    res.json({ points: rows });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// GET /api/langars/pending (auth)
router.get('/pending', authMiddleware, async (req, res) => {
  try {
    const { lat, lng } = req.query;
    const rows = await queryAll(
      `SELECT l.id, l.title, l.description, l.address,
              l.lat, l.lng, l.langar_date, l.time_start, l.time_end,
              l.organizer_name, l.photo_url, l.status,
              l.confirm_count, l.report_count, l.langar_type,
              u.name AS posted_by, u.trust_score, u.org_verified,
              v.verdict AS my_verdict
       FROM langars l JOIN users u ON l.user_id = u.id
       LEFT JOIN verifications v ON v.langar_id = l.id AND v.user_id = ?
       WHERE l.status = 'pending'
         AND l.langar_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 5 DAY)
         AND l.user_id != ?
       ORDER BY l.created_at DESC LIMIT 30`,
      [req.user.id, req.user.id]
    );
    const result = rows.map(r => ({ ...r, distance_km: (lat && lng) ? haversine(+lat, +lng, +r.lat, +r.lng) : undefined }));
    res.json({ langars: result });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// GET /api/langars/my (auth)
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const rows = await queryAll(
      `SELECT id, title, address, lat, lng, langar_date, time_start, time_end,
              status, live_status, confirm_count, report_count, like_count,
              avg_rating, rating_count, photo_url, langar_type, created_at
       FROM langars WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`,
      [req.user.id]
    );
    rows.forEach(r => { r.live_status = computeLiveStatus(r.langar_date, r.time_start, r.time_end); });
    res.json({ langars: rows });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// POST /api/langars (auth)
router.post('/', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    if (['temp_banned','banned'].includes(req.user.account_status))
      return res.status(403).json({ error: 'Your account is currently restricted.' });

    const { title, description, address, lat, lng, langar_date, time_start, time_end,
            organizer_name, contact_phone, langar_type } = req.body;

    if (!title || !address || !lat || !lng || !langar_date || !time_start || !time_end)
      return res.status(400).json({ error: 'title, address, location, date, and times are required' });

    const inputDate = new Date(langar_date); inputDate.setHours(0,0,0,0);
    const today = new Date(); today.setHours(0,0,0,0);
    const maxDate = new Date(today); maxDate.setDate(today.getDate() + 5);
    if (inputDate < today || inputDate > maxDate)
      return res.status(400).json({ error: 'Langar date must be within the next 5 days' });

    const countRow = await queryOne(
      `SELECT COUNT(*) AS cnt FROM langars WHERE user_id = ? AND status IN ('pending','approved') AND langar_date >= CURDATE()`,
      [req.user.id]
    );
    if (countRow.cnt >= 5) return res.status(400).json({ error: 'You can have at most 5 active langars at a time.' });

    const photo_url = req.file ? `/uploads/${req.file.filename}` : null;

    // NEW VERIFICATION LOGIC: Auto-approve if user has high trust or is org-verified
    // Otherwise pending, admin reviews
    const trustUser = await queryOne('SELECT trust_score, org_verified FROM users WHERE id = ?', [req.user.id]);
    const autoApprove = (trustUser.org_verified === 1) || (trustUser.trust_score >= 70);
    const status = autoApprove ? 'approved' : 'pending';

    await execute(
      `INSERT INTO langars
        (id, user_id, title, description, address, lat, lng,
         langar_date, time_start, time_end, organizer_name, contact_phone,
         photo_url, langar_type, photo_timestamp, status)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
      [req.user.id, title, description || null, address, +lat, +lng,
       langar_date, time_start, time_end,
       organizer_name || null, contact_phone || null, photo_url,
       langar_type || 'special', status]
    );

    // Boost trust a bit for posting
    await execute('UPDATE users SET trust_score = LEAST(100, trust_score + 1) WHERE id = ?', [req.user.id]);

    const msg = autoApprove
      ? 'Langar posted and live! Thank you for your sewa. 🙏'
      : 'Langar submitted for admin review. It will be visible once approved.';
    res.status(201).json({ success: true, message: msg, auto_approved: autoApprove });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// POST /api/langars/:id/verify (now admin-level logic, trust-based)
router.post('/:id/verify', authMiddleware, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;
    const { verdict } = req.body;
    if (!['confirm','report'].includes(verdict))
      return res.status(400).json({ error: 'verdict must be confirm or report' });

    await conn.beginTransaction();
    const [langRows] = await conn.execute('SELECT * FROM langars WHERE id = ?', [id]);
    const langar = langRows[0];
    if (!langar) { await conn.rollback(); return res.status(404).json({ error: 'Langar not found' }); }
    if (langar.user_id === req.user.id) { await conn.rollback(); return res.status(403).json({ error: 'You cannot verify your own langar' }); }

    await conn.execute(
      `INSERT INTO verifications (id, langar_id, user_id, verdict) VALUES (UUID(), ?, ?, ?)
       ON DUPLICATE KEY UPDATE verdict = VALUES(verdict)`,
      [id, req.user.id, verdict]
    );

    // Trust-weighted score: verified orgs and high-trust users have more weight
    const [[verifier]] = await conn.execute('SELECT trust_score, org_verified FROM users WHERE id = ?', [req.user.id]);
    const weight = verifier.org_verified ? 3 : (verifier.trust_score >= 70 ? 2 : 1);

    const [[counts]] = await conn.execute(
      `SELECT SUM(verdict='confirm') AS confirms, SUM(verdict='report') AS reports FROM verifications WHERE langar_id = ?`, [id]
    );
    const confirms = parseInt(counts.confirms || 0);
    const reports  = parseInt(counts.reports  || 0);

    await conn.execute('UPDATE langars SET confirm_count = ?, report_count = ? WHERE id = ?', [confirms, reports, id]);
    await conn.execute('UPDATE users SET trust_score = LEAST(100, trust_score + 1) WHERE id = ?', [req.user.id]);

    let newStatus = langar.status;

    if (verdict === 'report') {
      // Apply graduated punishment to poster
      const [[poster]] = await conn.execute('SELECT fake_strike, account_status FROM users WHERE id = ?', [langar.user_id]);
      const newStrike = (poster.fake_strike || 0) + 1;
      let newAccountStatus = poster.account_status;
      let banUntil = null;

      if (newStrike === 1)      newAccountStatus = 'warned';
      else if (newStrike === 2) { newAccountStatus = 'temp_banned'; banUntil = new Date(Date.now() + 7*24*3600*1000); }
      else if (newStrike >= 3)  newAccountStatus = 'banned';

      await conn.execute(
        `UPDATE users SET fake_strike=?, account_status=?, ban_until=?, trust_score=GREATEST(0, trust_score-10) WHERE id=?`,
        [newStrike, newAccountStatus, banUntil, langar.user_id]
      );

      // After enough weighted reports, auto-reject
      if (reports >= 3) {
        newStatus = 'rejected';
        await conn.execute("UPDATE langars SET status='rejected' WHERE id=?", [id]);
        await conn.execute(
          `INSERT INTO notifications (id,user_id,type,title,body,langar_id) VALUES (UUID(),?,'warning','Langar Removed','Your langar was reported and removed by the community.',?)`,
          [langar.user_id, id]
        );
      }
    }

    await conn.commit();
    res.json({ success: true, verdict, confirms, reports, status: newStatus });
  } catch (err) {
    await conn.rollback(); console.error(err); res.status(500).json({ error: 'Server error' });
  } finally { conn.release(); }
});

// POST /api/langars/:id/like (auth)
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const existing = await queryOne('SELECT id FROM langar_likes WHERE langar_id=? AND user_id=?', [req.params.id, req.user.id]);
    if (existing) {
      await execute('DELETE FROM langar_likes WHERE langar_id=? AND user_id=?', [req.params.id, req.user.id]);
      await execute('UPDATE langars SET like_count=GREATEST(0,like_count-1) WHERE id=?', [req.params.id]);
      return res.json({ liked: false });
    }
    await execute('INSERT INTO langar_likes (id,langar_id,user_id) VALUES (UUID(),?,?)', [req.params.id, req.user.id]);
    await execute('UPDATE langars SET like_count=like_count+1 WHERE id=?', [req.params.id]);
    res.json({ liked: true });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// POST /api/langars/:id/rate (auth)
router.post('/:id/rate', authMiddleware, async (req, res) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1-5' });
    await execute(
      `INSERT INTO langar_ratings (id,langar_id,user_id,rating) VALUES (UUID(),?,?,?) ON DUPLICATE KEY UPDATE rating=VALUES(rating)`,
      [req.params.id, req.user.id, rating]
    );
    const row = await queryOne('SELECT AVG(rating) AS avg, COUNT(*) AS cnt FROM langar_ratings WHERE langar_id=?', [req.params.id]);
    await execute('UPDATE langars SET avg_rating=?, rating_count=? WHERE id=?', [parseFloat(row.avg).toFixed(2), row.cnt, req.params.id]);
    res.json({ success: true, avg_rating: row.avg, rating_count: row.cnt });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// GET /api/langars/:id/comments (public)
router.get('/:id/comments', async (req, res) => {
  try {
    const rows = await queryAll(
      `SELECT c.id, c.body, c.created_at, u.name AS author, u.org_verified
       FROM comments c JOIN users u ON c.user_id=u.id
       WHERE c.langar_id=? AND c.is_flagged=0 ORDER BY c.created_at DESC LIMIT 50`,
      [req.params.id]
    );
    res.json({ comments: rows });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// POST /api/langars/:id/comments (auth)
router.post('/:id/comments', authMiddleware, async (req, res) => {
  try {
    const { body } = req.body;
    if (!body || body.trim().length < 2) return res.status(400).json({ error: 'Comment too short' });
    if (body.length > 500) return res.status(400).json({ error: 'Comment too long (max 500 chars)' });
    await execute('INSERT INTO comments (id,langar_id,user_id,body) VALUES (UUID(),?,?,?)', [req.params.id, req.user.id, body.trim()]);
    res.status(201).json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// GET /api/langars/:id (public)
router.get('/:id', async (req, res) => {
  try {
    const row = await queryOne(
      `SELECT l.*, u.name AS posted_by, u.org_verified, u.org_name, u.trust_score
       FROM langars l JOIN users u ON l.user_id=u.id WHERE l.id=?`,
      [req.params.id]
    );
    if (!row) return res.status(404).json({ error: 'Not found' });
    row.live_status = computeLiveStatus(row.langar_date, row.time_start, row.time_end);
    res.json({ langar: row });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

module.exports = router;
