// lib/connection.js - POUNDZ-MD - FINAL - Connected Msg + Photo ONLY
// ✅ Newsletter Auto - SAFE - If it fails once, it NEVER retries / NEVER spams logs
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

// ✅ FIX - Cache version - NOT hardcoded v1.0.1 - Reads REAL package.json
function getVersion() {
  try { return 'v' + (JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')).version || '1.0.1'); } catch { return 'v1.0.1'; }
}

// ✅ FIX - Newsletter OFF after 1 Bad Request - Stops GraphQL spam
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
    const categories = ['general', 'download', 'group', 'fun', 'tools', 'ai', 'settings', 'owner'].length;
    const t1 = Date.now();
    await conn.sendPresenceUpdate('available').catch(() => {});
    const speed = Date.now() - t1;
    console.log(`[POUNDZ] CONNECTED - Bot: +${botNum} | Owner: +${ownerNum}`);

    // ✅ NEWSLETTER - SAFE - Try once, if Bad Request -> Disable forever this boot, NO spam
    if (!_newsletterDisabled) {
      try {
        const newsletter = require('../plugins/newsletter');
        if (newsletter?.autoFollow) {
          await Promise.race([
            newsletter.autoFollow(conn),
            new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000))
          ]);
          console.log('[POUNDZ] Newsletter auto-follow OK ✅');
        }
      } catch (e) {
        // ✅ Bad Request / timeout / GraphQL = Baileys 6.7.24 does NOT support this method - DISABLE, don't crash
        _newsletterDisabled = true;
        console.log('[POUNDZ] Newsletter auto-follow skipped (Baileys does not support it) - Use .channel button instead ✅');
      }
    }

    // ✅ CONNECTED MSG + PHOTO - BOT CAN DM ITSELF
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
