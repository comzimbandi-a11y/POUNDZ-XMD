// lib/effects.js
function fx(title, body, footer = '🦋 POUNDZ-MD | 👑 My Boss - Dev Poundz') {
  return `╭━━━〔 *${title}* 〕━━━┈⊷\n┃\n${body.split('\n').map(l => `┃ ${l}`).join('\n')}\n┃\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n✨ ${footer} ✨`;
}
module.exports = { fx };
