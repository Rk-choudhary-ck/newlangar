const cron = require('node-cron');
const { execute, queryAll } = require('../db');

// Every 15 min: update live_status for approved langars
cron.schedule('*/15 * * * *', async () => {
  try {
    const rows = await queryAll(
      "SELECT id, langar_date, time_start, time_end FROM langars WHERE status = 'approved'"
    );
    const now     = new Date();
    const today   = now.toISOString().slice(0,10);
    const nowMins = now.getHours()*60 + now.getMinutes();

    for (const r of rows) {
      const dateStr = String(r.langar_date).slice(0,10);
      let live_status;
      if (dateStr !== today) {
        live_status = dateStr > today ? 'upcoming' : 'closed';
      } else {
        const [sh,sm] = r.time_start.toString().slice(0,5).split(':').map(Number);
        const [eh,em] = r.time_end.toString().slice(0,5).split(':').map(Number);
        const start = sh*60+sm, end = eh*60+em;
        if (nowMins < start)           live_status = 'upcoming';
        else if (nowMins > end)        live_status = 'closed';
        else if (end - nowMins <= 30)  live_status = 'ending_soon';
        else                           live_status = 'active';
      }
      await execute('UPDATE langars SET live_status = ? WHERE id = ?', [live_status, r.id]);
    }
    console.log(`[cron] Updated live_status for ${rows.length} langars`);
  } catch (err) {
    console.error('[cron] live_status error:', err.message);
  }
});

// Midnight: lift expired temp bans
cron.schedule('0 0 * * *', async () => {
  try {
    const result = await execute(
      "UPDATE users SET account_status='active', ban_until=NULL WHERE account_status='temp_banned' AND ban_until <= NOW()"
    );
    console.log(`[cron] Lifted ${result.affectedRows} temp bans`);
  } catch (err) {
    console.error('[cron] ban-lift error:', err.message);
  }
});
