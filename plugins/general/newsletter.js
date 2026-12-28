// plugins/general/newsletter.js - POUNDZ-MD - FIXED - registry.cmd
const { cmd } = require('../../lib/registry');
const FOOT = `\n\n> *POUNDZ-MD TECH SUPPORT*\n> *Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const CHANNEL = 'https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t';
const CHANNEL_ID = '0029VbEMhNYDOQITJQow2r2t';
const CHANNEL_JID = '0029VbEMhNYDOQITJQow2r2t@newsletter';
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
let lastFollow = 0;
async function autoFollow(conn) {
  if (!conn || !conn.newsletterFollow) { console.log('[POUNDZ] newsletterFollow not in this Baileys version, skip'); return false; }
  if (Date.now() - lastFollow < 3600000) return true;
  lastFollow = Date.now();
  try {
    await conn.newsletterFollow(CHANNEL_ID);
    console.log(`[POUNDZ] ✅ AUTO-FOLLOWED Channel: ${CHANNEL_ID}`);
    return true;
  } catch (e) {
    if (String(e.message || '').toLowerCase().includes('already')) { console.log(`[POUNDZ] Channel already followed ✅`); return true; }
    console.log(`[POUNDZ] Newsletter follow failed: ${e.message}`);
    return false;
  }
}

// FIXED: cmd({pattern, alias}, run) - NOT registry.command({name, aliases, run})
cmd({ pattern: 'follow', alias: ['followme', 'newsletter'], desc: 'Follow POUNDZ channel', category: 'general' }, async (ctx) => {
  lastFollow = 0;
  const ok = await autoFollow(ctx.conn);
  if (ok) return ctx.reply(detailsBox('📢 FOLLOWED ✅', [`📢 Status: FOLLOWED ✅`, `🦋 Bot: POUNDZ-MD`, `🔗 Channel: ${CHANNEL}`, `🆔 Channel ID: ${CHANNEL_JID}`]));
  return ctx.reply(detailsBox('📢 FOLLOW CHANNEL', [`📢 Status: Tap to follow 👆`, `🔗 Channel: ${CHANNEL}`, `🆔 Channel ID: ${CHANNEL_JID}`]));
});

cmd({ pattern: 'channel', alias: [], desc: 'Channel link', category: 'general' }, async (ctx) => {
  return ctx.reply(detailsBox('📢 POUNDZ-MD CHANNEL', [`📢 Name: POUNDZ-MD TECH SUPPORT`, `🔗 Link: ${CHANNEL}`, `🆔 Channel ID: ${CHANNEL_JID}`, `🦋 Owner: Dev Poundz`]));
});

module.exports = { autoFollow, CHANNEL, CHANNEL_ID, CHANNEL_JID };
console.log('[POUNDZ] plugins/general/newsletter.js loaded - FIXED');
