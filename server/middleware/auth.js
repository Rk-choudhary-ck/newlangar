const jwt = require('jsonwebtoken');
const { queryOne } = require('../db');

module.exports = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    const { userId } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await queryOne(
      'SELECT id, name, email, phone, login_type, trust_score, account_status, ban_until, org_verified, is_volunteer, lang_pref FROM users WHERE id = ?',
      [userId]
    );
    if (!user) return res.status(401).json({ error: 'User not found' });

    // Check temp ban expiry
    if (user.account_status === 'temp_banned' && user.ban_until && new Date() > new Date(user.ban_until)) {
      await require('../db').execute(
        "UPDATE users SET account_status='active', ban_until=NULL WHERE id=?", [userId]
      );
      user.account_status = 'active';
    }

    if (user.account_status === 'banned') {
      return res.status(403).json({ error: 'Account permanently banned.' });
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
