// plugins/newsletter.js - POUNDZ-MD - Newsletter - AUTO ALWAYS ON - FINAL
// ✅ AUTO-FOLLOW ALWAYS ON - NO command - NO off - EVERY connect
// ✅ connection.js calls autoFollow() on every connect
const { cmd } = require('../lib/registry');
const FOOTER = '\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*';
const CHANNEL = 'https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t';
const CHANNEL_ID = '0029VbEMhNYDOQITJQow2r2t@newsletter';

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
  if (ok) return reply(`📢 *FOLLOWED ✅*\n\nChannel: ${CHANNEL}\n\n🦋 POUNDZ-MD${FOOTER}`);
  return reply(`📢 *FOLLOW CHANNEL*\n\nTap to follow 👆\n🔗 ${CHANNEL}${FOOTER}`);
});

// .channel - just link
cmd({ pattern: 'channel', desc: 'Channel link', category: 'general' }, async ({ reply }) => {
  return reply(`📢 *POUNDZ-MD CHANNEL*\n\n🔗 ${CHANNEL}${FOOTER}`);
});

module.exports = { autoFollow, CHANNEL, CHANNEL_ID };
console.log('[POUNDZ] plugins/newsletter.js loaded - Auto-Follow ALWAYS ON');
