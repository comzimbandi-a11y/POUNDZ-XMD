// plugins/general/newsletter.js - POUNDZ-MD - Newsletter - AUTO ALWAYS ON - FINAL
// ✅ AUTO-FOLLOW ALWAYS ON - NO command - NO off - EVERY connect
// ✅ connection.js calls autoFollow() on every connect
const { cmd } = require('../lib/registry');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const CHANNEL = 'https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t';
const CHANNEL_ID = '0029VbEMhNYDOQITJQow2r2t@newsletter';
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;

// ✅ AUTO-FOLLOW - ALWAYS ON - called by lib/connection.js
async function autoFollow(conn) {
  try {
    await conn.newsletterFollow(CHANNEL_ID);
    console.log(`[POUNDZ] ✅ AUTO-FOLLOWED Channel: ${CHANNEL_ID}`);
    return true;
  } catch (e) {
    if (String(e.message || '').toLowerCase().includes('already')) {
      console.log(`[POUNDZ] Channel already followed ✅`);
      return true;
    }
    console.log(`[POUNDZ] Newsletter follow failed: ${e.message}`);
    return false;
  }
}

// .follow - follow NOW, 1x (for manual test)
cmd({ pattern: 'follow', alias: ['followme', 'newsletter'], desc: 'Follow POUNDZ channel', category: 'general' }, async ({ conn, reply }) => {
  const ok = await autoFollow(conn);
  if (ok) return reply(detailsBox('📢 FOLLOWED ✅', [`📢 Status: FOLLOWED ✅`, `🦋 Bot: POUNDZ-MD`, `🔗 Channel: ${CHANNEL}`, `🆔 Channel ID: ${CHANNEL_ID}`]));
  return reply(detailsBox('📢 FOLLOW CHANNEL', [`📢 Status: Tap to follow 👆`, `🔗 Channel: ${CHANNEL}`, `🆔 Channel ID: ${CHANNEL_ID}`]));
});

// .channel - just link
cmd({ pattern: 'channel', desc: 'Channel link', category: 'general' }, async ({ reply }) => {
  return reply(detailsBox('📢 POUNDZ-MD CHANNEL', [`📢 Name: POUNDZ-MD TECH SUPPORT`, `🔗 Link: ${CHANNEL}`, `🆔 Channel ID: ${CHANNEL_ID}`, `🦋 Owner: Dev Poundz`]));
});

module.exports = { autoFollow, CHANNEL, CHANNEL_ID };
console.log('[POUNDZ] plugins/general/newsletter.js loaded - FINAL - Auto-Follow ALWAYS ON - NEW Footer + MORE DETAILS');
