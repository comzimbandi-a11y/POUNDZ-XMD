// config.js - POUNDZ-MD - WORKING - SIMPLE
require('dotenv').config();

const repoName = (v) => (v || '').trim().replace(/\/+$/, '').replace(/\.git$/i, '').replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '');
const list = (v) => (v || '').split(',').map((s) => s.replace(/\D/g, '')).filter(Boolean);
const cleanNum = (v, fallback) => { const n = (v || '').replace(/\D/g, ''); return n || fallback; };
const num = (j) => String(j || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '');

// ===== ✏️ EDIT HERE ONLY - PUT ONE =====
const MY_OWNER_NUMBER = '263776196948';
const MY_PAIR_NUMBER = '263776196948'; // Pair number - bot will print pairing code
const MY_SESSION_ID = ''; // Leave empty if using Pair Number. Put Session Id here if you have it.
// =====================================

const OWNER_FALLBACK = '263776196948';
const OWNER_LIST = list(process.env.OWNER_NUMBER || MY_OWNER_NUMBER).length ? list(process.env.OWNER_NUMBER || MY_OWNER_NUMBER) : [OWNER_FALLBACK];

const SESSION_INPUT = (process.env.SESSION_ID || MY_SESSION_ID || '').trim();
const PAIR_INPUT = (process.env.PAIR_NUMBER || MY_PAIR_NUMBER || '').trim();

const PAIR_NUMBER = cleanNum(PAIR_INPUT, OWNER_LIST[0]);
const SESSION_ID = SESSION_INPUT || `poundzmd-${PAIR_NUMBER}`;
const OWNER_NUMBERS = [...new Set([...OWNER_LIST, PAIR_NUMBER])];

function isOwner(jid, botJid) {
  const n = num(jid);
  if (!n) return false;
  if (OWNER_NUMBERS.includes(n)) return true;
  if (botJid && num(botJid) === n) return true;
  return false;
}

module.exports = {
  BOT_NAME: (process.env.BOT_NAME || 'POUNDZ-MD').trim(),
  OWNER_NAME: (process.env.OWNER_NAME || 'Dev Poundz').trim(),
  OWNER_NUMBERS,
  OWNER_NUMBER: OWNER_LIST[0],
  ownerNumber: OWNER_LIST[0],
  PAIR_NUMBER,
  SESSION_ID,
  TIME_ZONE: (process.env.TIME_ZONE || 'Africa/Harare').trim(),
  UPDATE_REPO: repoName(process.env.UPDATE_REPO || 'comzimbandi-a11y/POUNDZ-XMD'),
  UPDATE_BRANCH: (process.env.UPDATE_BRANCH || 'main').trim(),
  GITHUB_TOKEN: (process.env.GITHUB_TOKEN || '').trim(),
  AUTO_UPDATE: (process.env.AUTO_UPDATE || 'off').toLowerCase(),
  STICKER_PACK: (process.env.STICKER_PACK || 'POUNDZ-MD').trim(),
  STICKER_AUTHOR: (process.env.STICKER_AUTHOR || 'Dev Poundz').trim(),
  PORT: process.env.PORT || 3000,
  REMOVEBG_KEY: (process.env.REMOVEBG_KEY || '').trim(),
  isOwner,
  DEFAULTS: {
    prefix: (process.env.PREFIX || '.').trim(),
    mode: (process.env.MODE || 'public').trim(),
    antilink: 'off',
    antidelete: 'off',
    welcome: 'off',
    goodbye: 'off',
    autoreadstatus: 'off',
    anticall: 'off',
    alwaysOnline: 'off',
    autobio: 'on',
    antitag: 'off',
    antibadword: 'off',
    antispam: 'off',
    antibug: 'off',
    antiforeign: 'off',
    chatbot: 'off',
    antivv: 'off',
    autoreact: 'off',
    autobioText: '🦋 POUNDZ-MD Online ✅',
  },
};

console.log('[POUNDZ-MD] ✅ config.js - OWNER: +' + module.exports.OWNER_NUMBER + ' - PAIR: +' + module.exports.PAIR_NUMBER + ' - SESSION: ' + module.exports.SESSION_ID);
