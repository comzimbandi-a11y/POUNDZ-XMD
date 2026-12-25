// lib/effects.js - FINAL - NEW Footer - OLD Powered by DELETED
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;

function fx(title, body, footer = FOOT) {
  return `╭━━━〔 *${title}* 〕━━━┈⊷\n┃\n${body.split('\n').map(l => `┃ ${l}`).join('\n')}\n┃\n╰━━━━━━━━━━━━━━━━━━━┈⊷${footer}`;
}

// ✅ NEW - Same box style as index.js / settings.js - Use this everywhere
function detailsBox(title, lines) {
  return `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
}

module.exports = { fx, detailsBox, FOOT };
