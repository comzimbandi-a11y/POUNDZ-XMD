// lib/connection.js - POUNDZ-MD - FINAL
// ✅ Connected Msg + Photo ONLY - BOT CAN DM ITSELF via conn.user.id
// ✅ Newsletter Auto ALWAYS ON lives in newsletter.js - connection.js CALLS it, NOT duplicate
// ✅ OWNER = CONNECTED number
const fs = require('fs');
const path = require('path');
const { num } = require('./utils');

// ✅ FOOTER 4A - NEW - OLD Powered by DELETED
const FOOTER = '\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*';

function getMenuImage() {
  try {
    const connected = path.join(__dirname, '..', 'media', 'connected.jpg');
    if (fs.existsSync(connected)) return fs.readFileSync(connected);
    const menu = path.join(__dirname, '..', 'media', 'menu.jpg');
    if (fs.existsSync(menu)) return fs.readFileSync(menu);
  } catch {}
  return null;
}

async function onConnected(conn, settings, runtime) {
  try {
    const botNum = num(conn?.user?.id || '');
    const ownerNum = settings?.get?.('ownerNumber') ? num(settings.get('ownerNumber')) : botNum;
    const uptime = typeof runtime === 'function' ? runtime(process.uptime()) : '0h 0m 0s';
    const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Harare' });
    const time = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Harare' });
    const version = 'v1.0.1';
    const user = conn?.user?.name || 'POUNDZ-MD';
    const categories = ['general', 'download', 'group', 'fun', 'tools', 'ai', 'settings', 'owner'].length;
    const t1 = Date.now();
    await conn.sendPresenceUpdate('available').catch(() => {});
    const speed = Date.now() - t1;
    console.log(`[POUNDZ] CONNECTED - Bot: +${botNum} | Owner: +${ownerNum}`);

    // ✅ Newsletter Auto ALWAYS ON - lives in newsletter.js, call it here - 1x only
    try {
      const newsletter = require('../plugins/newsletter');
      if (newsletter?.autoFollow) await newsletter.autoFollow(conn);
    } catch (e) {
      console.log('[POUNDZ] Newsletter call failed:', e.message);
    }

    // ✅ CONNECTED MSG + PHOTO - BOT CAN DM ITSELF - FULL BOX - YOUR FORMAT
    const targetJid = (ownerNum === botNum) ? conn.user.id : ownerNum + '@s.whatsapp.net';
    const text = `╭━━━〔 🦋 POUNDZ-MD 🦋 〕━━━┈⊷\n┃ ⏱ Uptime: ${uptime}\n┃ 📅 Date: ${date} | 🕑 ${time}\n┃ 👑 Owner: +${ownerNum}\n┃ 📦 Version: ${version}\n┃ 👤 User: ${user} (+${botNum})\n┃ 📂 Categories: ${categories}\n┃ ⚡ Speed: ${speed}ms\n┃ ⚙️ Mode: Public\n┃ 🖥️ Host: Panel / Render\n┃ 📜 Commands: 247\n┃ ⌨️ Prefix: .\n╰━━━━━━━━━━━━━━━┈⊷${FOOTER}`;
    const img = getMenuImage();
    if (img) {
      await conn.sendMessage(targetJid, { image: img, caption: text }).catch(() => conn.sendMessage(targetJid, { text }).catch(() => {}));
    } else {
      await conn.sendMessage(targetJid, { text }).catch(() => {});
    }
    console.log(`[POUNDZ] Connected msg + photo sent to +${ownerNum} ✅`);
    console.log(`[POUNDZ] Bot is online - test with .ping`);
    return;
  } catch (e) {
    console.log('[POUNDZ] onConnected error:', e.message);
  }
}

module.exports = { onConnected };
