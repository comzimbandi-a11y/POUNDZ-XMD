const { cmd } = require('../lib/registry');

cmd({ pattern: 'owner', alias: ['creator','boss'], desc: 'Owner contact', category: 'main' },
async ({ conn, mek, reply }) => {
  const number = '263776196948';
  const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:POUNDZ 🦋\nTEL;type=CELL;type=VOICE;waid=${number}:+${number}\nEND:VCARD`;
  await conn.sendMessage(mek.key.remoteJid, {
    contacts: { displayName: 'POUNDZ 🦋', contacts: [{ vcard }] }
  }, { quoted: mek });
  await reply(`👑 *Owner:* POUNDZ 🦋\n📞 +${number}`);
});
console.log('[POUNDZ] ownerContact.js loaded');
