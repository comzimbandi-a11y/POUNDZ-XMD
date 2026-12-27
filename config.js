// config.js - POUNDZ-MD - FIXED - NO 2 - CONSOLE LOG - DIRECT ONLY
require('dotenv').config();

// accepts owner/repo or a full GitHub URL (with or without .git) and returns owner/repo
const repoName = (v) => (v || '').trim().replace(/\/+$/, '').replace(/\.git$/i, '').replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '');
const list = (v) => (v || '').split(',').map((s) => s.replace(/\D/g, '')).filter(Boolean);
const cleanNum = (v, fallback) => { const n = (v || '').replace(/\D/g, ''); return n || fallback; };

const OWNER_FALLBACK = '263776196948';
const OWNER_LIST = list(process.env.OWNER_NUMBER).length ? list(process.env.OWNER_NUMBER) : [OWNER_FALLBACK];

module.exports = {
  BOT_NAME: (process.env.BOT_NAME || 'POUNDZ-MD').trim(),
  OWNER_NAME: (process.env.OWNER_NAME || 'Dev Poundz').trim(),
  // FIXED: fallback to your number if OWNER_NUMBER env is empty on Panel - POUNDZ-MD will still know owner
  OWNER_NUMBERS: OWNER_LIST,
  OWNER_NUMBER: OWNER_LIST[0],
  ownerNumber: OWNER_LIST[0],
  PAIR_NUMBER: cleanNum(process.env.PAIR_NUMBER, OWNER_FALLBACK),
  // FIXED: Harare, not Nairobi - you are in Zim, POUNDZ-MD uses Harare time
  TIME_ZONE: (process.env.TIME_ZONE || 'Africa/Harare').trim(),
  // Self-update from YOUR repo (see .update command)
  UPDATE_REPO: repoName(process.env.UPDATE_REPO || 'comzimbandi-a11y/POUNDZ-XMD'),
  UPDATE_BRANCH: (process.env.UPDATE_BRANCH || 'main').trim(),
  GITHUB_TOKEN: (process.env.GITHUB_TOKEN || '').trim(),
  AUTO_UPDATE: (process.env.AUTO_UPDATE || 'off').toLowerCase(),
  STICKER_PACK: (process.env.STICKER_PACK || 'POUNDZ-MD').trim(),
  STICKER_AUTHOR: (process.env.STICKER_AUTHOR || 'Dev Poundz').trim(),
  // FIXED: session + port + removebg - used in index.js / tools.js but were missing before
  SESSION_ID: (process.env.SESSION_ID || '').trim(),
  PORT: process.env.PORT || 3000,
  REMOVEBG_KEY: (process.env.REMOVEBG_KEY || '').trim(),

  // Defaults for runtime settings (can be changed in chat with the .set command,
  // changes are saved to data/settings.json - POUNDZ-MD reads settings.json first, config is fallback)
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
    // FIXED: these were used in group.js / protection.js / chatbot.js but missing here, so they never worked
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

console.log('[POUNDZ-MD] ✅ config.js loaded - BOT: ' + module.exports.BOT_NAME + ' - OWNER: +' + module.exports.OWNER_NUMBER + ' - PREFIX: ' + module.exports.DEFAULTS.prefix + ' - MODE: ' + module.exports.DEFAULTS.mode + ' - TIMEZONE: ' + module.exports.TIME_ZONE + ' - REPO: ' + module.exports.UPDATE_REPO);
