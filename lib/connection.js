// lib/connection.js - POUNDZ-MD - NO SELF DM + AUTO-FOLLOW NEWSLETTER - FINAL
const fs = require('fs');
const path = require('path');
const { num } = require('./utils');

const BOT_QUOTE = '🦋 POUNDZ-MD | Fastest in Zim, No Debate ⚡ | 👑 Dev Poundz';
// ✅ YOUR CHANNEL - https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t
const CHANNEL_ID = '0029VbEMhNYDOQITJQow2r2t@newsletter';

function getMenuImage() {
  try {
    const p = path.join(__dirname, '..', 'assets', 'menu.jpg');
    if (fs.existsSync(p)) return fs.readFileSync(p);
  } catch {}
  return null;
}

async function onConnected(conn, settings, runtime) {
  try {
    const botNum = num(conn?.user?.id || '');
    const uptime = typeof runtime === 'function' ? runtime(process.uptime()) : '0h 0m 0s';

    console.log(`[POUNDZ] CONNECTED - Bot: +${botNum} | Owner: +${botNum}`);
    console.log(`[POUNDZ] CONNECTED DM skipped - Bot = Owner (+${botNum}), bot cannot DM itself ✅`);

    // ✅ AUTO-FOLLOW NEWSLETTER - bot follows your Channel on every connect
    try {
      await conn.newsletterFollow(CHANNEL_ID);
      console.log(`[POUNDZ] ✅ AUTO-FOLLOWED Channel: ${CHANNEL_ID}`);
    } catch (e) {
      if (String(e.message || '').toLowerCase().includes('already')) {
        console.log(`[POUNDZ] Channel already followed ✅`);
      } else {
        console.log(`[POUNDZ] Newsletter follow failed (will retry next connect): ${e.message}`);
      }
    }

    console.log(`[POUNDZ] Bot is online - test with .ping from same number (Message yourself)`);
    return;
  } catch (e) {
    console.log('[POUNDZ] onConnected error:', e.message);
  }
}

module.exports = { onConnected };
