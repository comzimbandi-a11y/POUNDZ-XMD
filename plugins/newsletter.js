// plugins/newsletter.js - POUNDZ-MD - Newsletter / AutoFollow - SEPARATE JAZZ
// ✅ NO auto-follow on connect - only when owner types .autofollow / .follow
const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const FOOTER = '\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*';
const CHANNEL = 'https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t';
const CHANNEL_ID = '0029VbEMhNYDOQITJQow2r2t@newsletter';

async function doFollow(conn) {
  try {
    await conn.newsletterFollow(CHANNEL_ID);
    return true;
  } catch (e) {
    if (String(e.message || '').toLowerCase().includes('already')) return true;
    return false;
  }
}

// .follow - follow channel NOW, 1x
cmd({ pattern: 'follow', alias: ['followme', 'newsletter'], desc: 'Follow POUNDZ channel', category: 'general' }, async ({ conn, reply, isOwner }) => {
  const ok = await doFollow(conn);
  if (ok) return reply(`📢 *FOLLOWED ✅*\n\nChannel: ${CHANNEL}\n\n🦋 POUNDZ-MD${FOOTER}`);
  return reply(`📢 *FOLLOW CHANNEL*\n\nTap to follow 👆\n🔗 ${CHANNEL}${FOOTER}`);
});

// .autofollow on / off - auto-follow on NEXT connect only if YOU turn it on
cmd({ pattern: 'autofollow', desc: 'AutoFollow on/off', category: 'settings' }, async ({ reply, text, isOwner }) => {
  if (!isOwner) return reply(`⛔ Owner only${FOOTER}`);
  const v = (text || '').toLowerCase().trim();
  if (v === 'on' || v === 'off') {
    settings.set('autofollow', v);
    if (v === 'on') {
      // follow right now too
      await doFollow(require('../lib/connection')._conn || global._poundzConn).catch(()=>{});
      return reply(`📢 *AUTOFOLLOW ON ✅*\n\nBot will follow channel on next connect + followed now${FOOTER}`);
    }
    return reply(`📢 *AUTOFOLLOW OFF ❌*\n\nBot will NOT auto-follow${FOOTER}`);
  }
  return reply(`📢 *AUTOFOLLOW: ${(settings.get('autofollow') || 'off').toUpperCase()}*\n\nUsage:\n.autofollow on\n.autofollow off\n.follow - follow now${FOOTER}`);
});

// .channel - just link, no follow
cmd({ pattern: 'channel', desc: 'Channel link', category: 'general' }, async ({ reply }) => {
  return reply(`📢 *POUNDZ-MD CHANNEL*\n\n🔗 ${CHANNEL}${FOOTER}`);
});

console.log('[POUNDZ] plugins/newsletter.js loaded - AutoFollow jazz - NO auto on connect');
