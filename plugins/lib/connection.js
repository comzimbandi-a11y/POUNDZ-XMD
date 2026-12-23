// lib/connection.js - POUNDZ-MD Connection Message + Image + Surroundings
const fs = require('fs');
const path = require('path');

const OWNER_JID = '263776196948@s.whatsapp.net';
const BOT_NAME = 'POUNDZ-MD';
const HOST = 'Panel';

function getImage() {
  const img = path.join(__dirname, '..', 'assets', 'connected.jpg');
  if (fs.existsSync(img)) return img;
  return null;
}

function getCaption(settings, runtime) {
  const prefix = settings.get('prefix') || '.';
  const mode = settings.get('mode') || 'public';
  return `╭━━━〔 *${BOT_NAME} CONNECTED* 〕━━━┈⊷
┃ 🦋 *POUNDZ-MD is now ONLINE* 🦋
┃
┃ ✦ *Bot:* ${BOT_NAME}
┃ ✦ *Owner:* Dev Poundz
┃ ✦ *Number:* 263776196948
┃ ✦ *Host:* ${HOST}
┃ ✦ *Mode:* ${mode}
┃ ✦ *Prefix:* ${prefix}
┃ ✦ *Uptime:* ${runtime(process.uptime())}
┃ ✦ *Commands:* 56+
┃
┃ ⚡ *Fastest Bot in Zim* ⚡
┃
┃ ⌜ Type ${prefix}menu to see all commands
┃ ⌜ Type ${prefix}ping to test speed
╰━━━━━━━━━━━━━━━━━━━┈⊷`;
}

async function onConnected(conn, settings, runtime) {
  for (let i = 1; i <= 3; i++) {
    try {
      const img = getImage();
      const caption = getCaption(settings, runtime);
      if (img) {
        await conn.sendMessage(OWNER_JID, { image: { url: img }, caption });
      } else {
        await conn.sendMessage(OWNER_JID, { text: caption });
      }
      console.log('[POUNDZ] Connection message + image sent');
      return;
    } catch (e) {
      console.log(`[POUNDZ] Connection try ${i} failed: ${e.message}`);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
}

module.exports = { onConnected };
