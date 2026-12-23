// lib/connection.js - POUNDZ-MD - CONNECTED DM - FINAL
const fs = require('fs');
const path = require('path');

// ===== CHANGE THIS TO YOUR PERSONAL NUMBER (NOT bot number) =====
const OWNER_DM = '263776196948'; // <-- e.g. 263776196948, your number you chat from
// ================================================================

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
    const ownerJid = OWNER_DM + '@s.whatsapp.net';
    const uptime = typeof runtime === 'function' ? runtime(process.uptime()) : '0h 0m 0s';

    const text = `╭━━━〔 *POUNDZ-MD CONNECTED* 〕━━━┈⊷\n` +
      `┃ ✅ *Status:* Online\n` +
      `┃ ⚡ *Quote:* Fastest in Zim, No Debate\n` +
      `┃ 👑 *Owner:* Dev Poundz\n` +
      `┃ ⏱ *Uptime:* ${uptime}\n` +
      `┃ 📜 *Type:* .menu to see commands\n` +
      `╰━━━━━━━━━━━━━━━━━━━┈⊷\n\n${BOT_QUOTE}`;

    console.log(`[POUNDZ] Sending CONNECTED DM to ${OWNER_DM}...`);

    const img = getMenuImage();

    // Send ONCE only - no 3 tries, no spam
    try {
      if (img) {
        await conn.sendMessage(ownerJid, { image: img, caption: text });
      } else {
        await conn.sendMessage(ownerJid, { text });
      }
      console.log(`[POUNDZ] ✅ CONNECTED DM sent to ${OWNER_DM}`);
    } catch (e) {
      console.log(`[POUNDZ] CONNECTED DM failed: ${e.message}`);
      console.log(`[POUNDZ] TIP: Fuck you OWNER_DM must be DIFFERENT from bot number 263776196948`);
    }
    return;
  } catch (e) {
    console.log('[POUNDZ] onConnected error:', e.message);
  }
}

module.exports = { onConnected };
