// lib/connection.js - POUNDZ-MD - FINAL
// ✅ NEWSLETTER AUTO-FOLLOW ALWAYS ON - NO command - EVERY connect
// ✅ BOT CAN DM ITSELF - uses conn.user.id
// ✅ OWNER = CONNECTED number
const fs = require('fs');
const path = require('path');
const { num } = require('./utils');

const FOOTER = '\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*';
// ✅ YOUR CHANNEL - ALWAYS ON
const CHANNEL_ID = '0029VbEMhNYDOQITJQow2r2t@newsletter';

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
    console.log(`[POUNDZ] CONNECTED - Bot: +${botNum} | Owner: +${ownerNum}`);

    // ✅ ADDED - NEWSLETTER AUTO-FOLLOW ALWAYS ON - NO command, NO off
    try {
      await conn.newsletterFollow(CHANNEL_ID);
      console.log(`[POUNDZ] ✅ AUTO-FOLLOWED Channel: ${CHANNEL_ID}`);
    } catch (e) {
      if (String(e.message || '').toLowerCase().includes('already')) {
        console.log(`[POUNDZ] Channel already followed ✅`);
      } else {
        console.log(`[POUNDZ] Newsletter follow failed: ${e.message}`);
      }
    }

    // ✅ CONNECTED MSG + PHOTO - BOT CAN DM ITSELF
    const targetJid = (ownerNum === botNum) ? conn.user.id : ownerNum + '@s.whatsapp.net';
    const text = `✅ *POUNDZ-MD CONNECTED* 🦋\n\n🤖 Bot: +${botNum}\n👑 Owner: +${ownerNum}\n⏱ Uptime: ${uptime}\n\n🔥 Bot is ONLINE - Fastest in Zim, No Debate\n\nType .menu to see commands${FOOTER}`;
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
