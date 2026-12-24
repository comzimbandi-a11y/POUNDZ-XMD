// plugins/owner.js - STRONG - OWNS .owner, no duplicate in main.js
const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const { num } = require('../lib/utils');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;

cmd({ pattern: 'owner', alias: ['creator', 'boss', 'poundz', 'dev'], desc: 'Owner contact', category: 'main' },
async ({ conn, mek, reply }) => {
  // ✅ STRONG: bot number is ALWAYS owner + setowner number if set
  const botNum = num(conn?.user?.id || '') || '263776196948';
  const extra = settings.get('ownerNumber') ? num(settings.get('ownerNumber')) : '';
  const number = botNum; // POUNDZ = bot number
  const name = settings.get('ownerName') || 'POUNDZ 🦋';
  const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL;type=CELL;type=VOICE;waid=${number}:+${number}\nEND:VCARD`;
  await conn.sendMessage(mek.key.remoteJid, {
    contacts: { displayName: name, contacts: [{ vcard }] }
  }, { quoted: mek });
  let text = `👑 *Owner:* ${name}\n📞 +${number}\n🤖 *Bot:* +${botNum}`;
  if (extra && extra !== number) text += `\n📞 *Extra Owner:* +${extra}`;
  text += `\n\n💬 Text him for bot help, don't spam ❤️`;
  await reply(text + FOOT);
});
console.log('[POUNDZ] plugins/owner.js loaded - OWNS .owner - no duplicate');
