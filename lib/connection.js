// lib/connection.js - POUNDZ-MD - FINAL - Connected Msg + Photo ONLY
const fs = require('fs');
const path = require('path');
const { num } = require('./utils');
const FOOTER = '\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*';
// ✅ YOUR IMAGE - assets/ version
const MENU_IMG_URL = 'https://raw.githubusercontent.com/comzimbandi-a11y/POUNDZ-XMD/main/assets/menu.jpg';
function detectHost() {
  if (process.env.RENDER || process.env.RENDER_SERVICE_NAME || process.env.RENDER_EXTERNAL_HOSTNAME || process.env.IS_RENDER) return 'Render';
  if (process.env.PTERODACTYL || process.env.PTERODACTYL_API_KEY || process.env.SERVER_MEMORY || (process.env.HOSTNAME || '').toLowerCase().includes('panel')) return 'Panel';
  if (process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_SERVICE_NAME) return 'Railway';
  if (process.env.HEROKU_APP_NAME) return 'Heroku';
  if (process.env.KOYEB) return 'Koyeb';
  return 'VPS';
}
const HOST = detectHost();
function getMenuImage() {
  try {
    const candidates = [
      // ✅ 1 - ASSETS - where you uploaded
      path.join(__dirname, '..', 'assets', 'connected.jpg'),
      path.join(__dirname, '..', 'assets', 'menu.jpg'),
      path.join(__dirname, '..', 'assets', 'connected.jpeg'),
      path.join(__dirname, '..', 'assets', 'menu.jpeg'),
      path.join(__dirname, '..', 'assets', 'connected.png'),
      path.join(__dirname, '..', 'assets', 'menu.png'),
      // ✅ 2 - MEDIA
      path.join(__dirname, '..', 'media', 'connected.jpg'),
      path.join(__dirname, '..', 'media', 'menu.jpg'),
      // ✅ 3 - ROOT
      path.join(__dirname, '..', 'menu.jpg'),
      path.join(__dirname, '..', 'connected.jpg'),
    ];
    for (const p of candidates) {
      if (fs.existsSync(p)) return { file: fs.readFileSync(p) };
    }
  } catch {}
  // ✅ 4 - URL fallback - assets/menu.jpg on GitHub
  return { url: MENU_IMG_URL };
}
function getVersion() {
  try { return 'v' + (JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')).version || '1.0.1'); } catch { return 'v1.0.1'; }
}
let _newsletterDisabled = false;
async function onConnected(conn, settings, runtime) {
  try {
    const botNum = num(conn?.user?.id || '');
    const ownerNum = settings?.get?.('ownerNumber') ? num(settings.get('ownerNumber')) : botNum;
    const uptime = typeof runtime === 'function' ? runtime(process.uptime()) : '0h 0m 0s';
    const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Harare' });
    const time = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Harare' });
    const version = getVersion();
    const user = conn?.user?.name || 'POUNDZ-MD';
    const mode = (settings?.get?.('mode') || 'public').toUpperCase();
    const prefix = settings?.get?.('prefix') || '.';
    let cmdCount = 0;
    try { cmdCount = require('./registry').commands.length || 0; } catch { cmdCount = 0; }
    const t1 = Date.now();
    await conn.sendPresenceUpdate('available').catch(() => {});
    const speed = Date.now() - t1;
    console.log(`[POUNDZ] CONNECTED - Bot: +${botNum} | Owner: +${ownerNum}`);
    if (!_newsletterDisabled) {
      try {
        // ✅ FIXED PATH - File 6 is in plugins/general/
        const newsletter = require('../plugins/general/newsletter');
        if (newsletter?.autoFollow) {
          await Promise.race([ newsletter.autoFollow(conn), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000)) ]);
          console.log('[POUNDZ] Newsletter auto-follow OK ✅');
        }
      } catch (e) { _newsletterDisabled = true; console.log('[POUNDZ] Newsletter auto-follow skipped (Baileys does not support it) - Use .channel button instead ✅'); }
    }
    const targetJid = (ownerNum === botNum) ? conn.user.id : ownerNum + '@s.whatsapp.net';
    const text = `╭━━━〔 🦋 POUNDZ-MD 🦋 〕━━━┈⊷\n┃ ⏱ Uptime: ${uptime}\n┃ 📅 Date: ${date} | 🕑 ${time}\n┃ 👑 Owner: +${ownerNum}\n┃ 📦 Version: ${version}\n┃ 👤 User: ${user} (+${botNum})\n┃ 📜 Commands: ${cmdCount}\n┃ ⚡ Speed: ${speed}ms\n┃ ⚙️ Mode: ${mode}\n┃ 🖥️ Host: ${HOST}\n┃ ⌨️ Prefix: ${prefix}\n╰━━━━━━━━━━━━━━━┈⊷${FOOTER}`;
    const img = getMenuImage();
    if (img?.file) { await conn.sendMessage(targetJid, { image: img.file, caption: text }).catch(() => conn.sendMessage(targetJid, { text }).catch(() => {})); }
    else if (img?.url) { await conn.sendMessage(targetJid, { image: { url: img.url }, caption: text }).catch(() => conn.sendMessage(targetJid, { text }).catch(() => {})); }
    else { await conn.sendMessage(targetJid, { text }).catch(() => {}); }
    console.log(`[POUNDZ] Connected msg + photo sent to +${ownerNum} ✅`);
    console.log(`[POUNDZ] Bot is online - test with .ping`);
    return;
  } catch (e) { console.log('[POUNDZ] onConnected error:', e.message); }
}
module.exports = { onConnected };
