require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const path       = require('path');
const langars    = require('./routes/langars');
const auth       = require('./routes/auth');
const community  = require('./routes/community');
const admin      = require('./routes/admin');
require('./jobs/cron');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',      auth);
app.use('/api/langars',   langars);
app.use('/api/community', community);
app.use('/api/admin',     admin);

app.get('/api/health', (_, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
