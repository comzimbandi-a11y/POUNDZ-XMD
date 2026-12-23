require('dotenv').config();

// accepts owner/repo or a full GitHub URL (with or without .git) and returns owner/repo
const repoName = (v) => (v || '').trim().replace(/\/+$/, '').replace(/\.git$/i, '').replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '');

const list = (v) => (v || '').split(',').map((s) => s.replace(/\D/g, '')).filter(Boolean);

module.exports = {
  BOT_NAME: process.env.BOT_NAME || 'POUNDZ-MD',
  OWNER_NAME: process.env.OWNER_NAME || 'Dev Poundz',
  // FIXED: fallback to your number if OWNER_NUMBER env is empty on Panel
  OWNER_NUMBERS: list(process.env.OWNER_NUMBER).length ? list(process.env.OWNER_NUMBER) : ['263776196948'],
  OWNER_NUMBER: (process.env.OWNER_NUMBER || '263776196948').replace(/\D/g, ''),
  PAIR_NUMBER: (process.env.PAIR_NUMBER || '263776196948').replace(/\D/g, ''),
  // FIXED: Harare, not Nairobi - you are in Zim
  TIME_ZONE: process.env.TIME_ZONE || 'Africa/Harare',
  // Self-update from YOUR repo (see .update command)
  UPDATE_REPO: repoName(process.env.UPDATE_REPO || 'comzimbandi-a11y/POUNDZ-XMD'), // owner/repo
  UPDATE_BRANCH: (process.env.UPDATE_BRANCH || 'main').trim(),
  GITHUB_TOKEN: (process.env.GITHUB_TOKEN || '').trim(),      // only for private repos
  AUTO_UPDATE: (process.env.AUTO_UPDATE || 'off').toLowerCase(), // on = pull latest at every boot
  STICKER_PACK: process.env.STICKER_PACK || 'POUNDZ-MD',
  STICKER_AUTHOR: process.env.STICKER_AUTHOR || 'Dev Poundz',
  SUDO: list(process.env.SUDO),

  // Links for .repo / .channel / .group
  CHANNEL_URL: process.env.CHANNEL_URL || 'https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t',
  GROUP_URL: process.env.GROUP_URL || 'https://chat.whatsapp.com/L56Q8asDM390l86OPqOxHJ?s=cl&p=a&iam=2',

  // Defaults for runtime settings (can be changed in chat with .set command,
  // changes are saved to data/settings.json)
  DEFAULTS: {
    prefix: process.env.PREFIX || '.',
    mode: process.env.MODE || 'public', // public | private
    botOff: false,
    botName: process.env.BOT_NAME || 'POUNDZ-MD',
    antilink: 'off',                    // off | delete | kick
    antidelete: 'off',                  // off | chat | dm
    welcome: 'off',                     // on | off
    goodbye: 'off',                     // on | off
    autoreadstatus: 'off',              // on | off
    anticall: 'off',                    // on | off
    alwaysOnline: 'off',                // on | off
    autobio: 'off',                     // on | off
    antitag: 'off',                     // on | off
    // FIXED: these were missing, so .autotyping etc never worked
    chatbot: 'off',                     // on | off
    autoread: 'off',                    // on | off
    autoreact: 'off',                   // on | off
    antivv: 'off',                      // on | off
    autovv: 'off',                      // on | off
    autostatus: 'off',                  // on | off
    autotyping: false,                  // true / false - used in index.js
    autorecord: false,                  // true / false - used in index.js
    typing: 'off',                      // on | off - alias for autotyping
    recording: 'off',                   // on | off - alias for autorecord
  },
};
