// lib/connection.js - POUNDZ-MD - CONNECTED DM - FIXED - NO SELF DM
const fs = require('fs');
const path = require('path');
const { num } = require('./utils');

const BOT_QUOTE = '🦋 POUNDZ-MD | Fastest in Zim, No Debate ⚡ | 👑 Dev Poundz';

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

    // ✅ FIXED: Bot = Owner = same number - WhatsApp BLOCKS bot DMing itself with bad-request
    // So we SKIP the DM. Bot is already online, no DM needed.
    // If you want a CONNECTED DM in future, set OWNER_DM to a DIFFERENT number in config.js
    // For same-number testing, test with .ping in Message yourself - see index.js append fix
    console.log(`[POUNDZ] CONNECTED DM skipped - Bot = Owner (+${botNum}), bot cannot DM itself ✅`);
    console.log(`[POUNDZ] Bot is online - test with .ping from same number (Message yourself)`);
    return;
  } catch (e) {
    console.log('[POUNDZ] onConnected error:', e.message);
  }
}

module.exports = { onConnected };
