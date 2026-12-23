const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const config = require('../config');
const { fx } = require('../lib/effects');

// DETECT HOST - Render or Panel ✅
function detectHost() {
  if (process.env.RENDER || process.env.RENDER_SERVICE_NAME || process.env.RENDER_EXTERNAL_HOSTNAME || process.env.IS_RENDER) return 'Render';
  if (process.env.PTERODACTYL || process.env.PTERODACTYL_API_KEY || process.env.SERVER_MEMORY || (process.env.HOSTNAME || '').toLowerCase().includes('panel')) return 'Panel';
  if (process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_SERVICE_NAME) return 'Railway';
  if (process.env.HEROKU_APP_NAME) return 'Heroku';
  if (process.env.KOYEB) return 'Koyeb';
  return 'VPS';
}
const HOST = detectHost();

const OWNER_NUMBER = '263776196948';
const OWNER_REPLY = fx('📛 OWNER ONLY', 'I only listen to my Boss - Dev Poundz 🦋');
const REPO = 'comzimbandi-a11y/POUNDZ-XMD';
const BRANCH = 'main';
const isOwner = (ctx) => {
  const sender = (ctx.sender || ctx.mek?.key?.participant || ctx.mek?.key?.remoteJid || '').split('@')[0].split(':')[0];
  return sender === OWNER_NUMBER || ctx.isOwner === true;
};
const check = (ctx) => { if (!isOwner(ctx)) { ctx.reply(OWNER_REPLY); return false; } return true; };

const VALUES = {
  mode: ['public', 'private'],
  antilink: ['off', 'delete', 'kick'],
  antidelete: ['off', 'chat', 'dm'],
  welcome: ['on', 'off'],
  autoreadstatus: ['on', 'off'],
  anticall: ['on', 'off'],
  chatbot: ['on', 'off'],
  autobio: ['on', 'off'],
  autoread: ['on', 'off'],
  autoreact: ['on', 'off'],
  antivv: ['on', 'off'],
  autovv: ['on', 'off'],
  goodbye: ['on', 'off'],
  alwaysonline: ['on', 'off'],
  typing: ['on', 'off'],
  recording: ['on', 'off'],
};

cmd({ pattern: 'set', desc: 'Change a setting: .set <name> <value>', category: 'owner', owner: true },
  async (ctx) => {
    const { args, reply, prefix } = ctx; if (!check(ctx)) return;
    const [key, value] = [args[0]?.toLowerCase(), args[1]?.toLowerCase()];
    if (!key) {
      const s = settings.all ? settings.all() : {};
      return reply(fx('⚙️ SETTINGS', Object.entries(VALUES).map(([k, v]) => `• ${k}: *${s[k] || 'off'}* (${v.join(' | ')})`).join('\n') + `\n\nUsage: ${prefix}set <name> <value>`));
    }
    if (!VALUES[key]) return reply(fx('⚠️ UNKNOWN SETTING', `Options: ${Object.keys(VALUES).join(', ')}`));
    if (!VALUES[key].includes(value)) return reply(fx('⚠️ WRONG VALUE', `Value must be: ${VALUES[key].join(', ')}`));
    settings.set(key, value);
    reply(fx('✅ SET', `${key} is now *${value}*, bro!`));
  });

cmd({ pattern: 'setprefix', desc: 'Change prefix', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const p = args[0]; if (!p || p.length > 3) return reply(fx('⌨️ SETPREFIX', 'Usage: .setprefix !')); settings.set('prefix', p); reply(fx('✅ PREFIX', `Prefix is now *${p}*`)); });

cmd({ pattern: 'setbotname', desc: 'Change bot name', category: 'owner', owner: true },
  async (ctx) => { const { text, reply } = ctx; if (!check(ctx)) return; if (!text) return reply(fx('🤖 SETBOTNAME', 'Usage: .setbotname POUNDZ MD')); settings.set('botName', text); settings.set('botname', text); reply(fx('✅ BOT NAME', `Bot name is now *${text}*`)); });

cmd({ pattern: 'setownername', desc: 'Change owner name', category: 'owner', owner: true },
  async (ctx) => { const { text, reply } = ctx; if (!check(ctx)) return; if (!text) return reply(fx('👑 SET BOSS NAME', 'Usage: .setownername Dev Poundz')); settings.set('ownerName', text); settings.set('ownername', text); reply(fx('✅ BOSS NAME', `Boss name is now *${text}*`)); });

cmd({ pattern: 'setownernumber', desc: 'Change owner number', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const n = args[0]?.replace(/[^0-9]/g, ''); if (!n) return reply(fx('👑 SET BOSS NUMBER', 'Usage: .setownernumber 263776196948')); settings.set('ownerNumber', n); settings.set('ownernumber', n); reply(fx('✅ BOSS NUMBER', `Boss number is now *${n}*`)); });

cmd({ pattern: 'setmode', desc: 'Change mode', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const m = args[0]?.toLowerCase(); if (!['public', 'private'].includes(m)) return reply(fx('⚙️ SETMODE', 'Usage: .setmode public / private')); settings.set('mode', m); reply(fx('✅ MODE', `Mode is now *${m}*`)); });

cmd({ pattern: 'setwelcome', desc: 'Welcome on/off', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply(fx('🎉 SETWELCOME', 'Usage: .setwelcome on / off')); settings.set('welcome', v); reply(fx('✅ WELCOME', `Welcome is now *${v}*`)); });

cmd({ pattern: 'setgoodbye', desc: 'Goodbye on/off', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply(fx('👋 SETGOODBYE', 'Usage: .setgoodbye on / off')); settings.set('goodbye', v); reply(fx('✅ GOODBYE', `Goodbye is now *${v}*`)); });

cmd({ pattern: 'setantilink', desc: 'Antilink setting', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['off', 'delete', 'kick'].includes(v)) return reply(fx('🔗 SETANTILINK', 'Usage: .setantilink off / delete / kick')); settings.set('antilink', v); reply(fx('✅ ANTILINK', `Antilink is now *${v}*`)); });

cmd({ pattern: 'setantidelete', desc: 'Antidelete setting', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['off', 'chat', 'dm'].includes(v)) return reply(fx('👁️ SETANTIDELETE', 'Usage: .setantidelete off / chat / dm')); settings.set('antidelete', v); reply(fx('✅ ANTIDELETE', `Antidelete is now *${v}*`)); });

cmd({ pattern: 'setanticall', desc: 'Anticall on/off', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply(fx('📵 SETANTICALL', 'Usage: .setanticall on / off')); settings.set('anticall', v); reply(fx('✅ ANTICALL', `Anticall is now *${v}*`)); });

cmd({ pattern: 'setchatbot', desc: 'Chatbot on/off', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply(fx('🤖 SETCHATBOT', 'Usage: .setchatbot on / off')); settings.set('chatbot', v); reply(fx('✅ CHATBOT', `Chatbot is now *${v}*`)); });

cmd({ pattern: 'setautobio', desc: 'Autobio on/off', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply(fx('📝 SETAUTOBIO', 'Usage: .setautobio on / off')); settings.set('autobio', v); reply(fx('✅ AUTOBIO', `Autobio is now *${v}*`)); });

cmd({ pattern: 'setlist', desc: 'List all set commands', category: 'owner', owner: true },
  async (ctx) => { const { reply, prefix } = ctx; if (!check(ctx)) return; reply(fx('⚙️ SET COMMANDS', `${prefix}set <name> <value>\n${prefix}setprefix !\n${prefix}setbotname POUNDZ MD\n${prefix}setownername Dev Poundz\n${prefix}setownernumber 263776196948\n${prefix}setmode public/private\n${prefix}setwelcome on/off\n${prefix}setgoodbye on/off\n${prefix}setantilink off/delete/kick\n${prefix}setantidelete off/chat/dm\n${prefix}setanticall on/off\n${prefix}setchatbot on/off\n${prefix}setautobio on/off`)); });

cmd({ pattern: 'broadcast', alias: ['bc'], desc: 'Send to all groups', category: 'owner', owner: true },
  async (ctx) => {
    const { conn, text, reply } = ctx; if (!check(ctx)) return;
    if (!text) return reply(fx('📢 BROADCAST', 'Usage: .broadcast Hello everyone!'));
    const groups = Object.keys(await conn.groupFetchAllParticipating());
    let sent = 0;
    for (const id of groups) { await conn.sendMessage(id, { text: fx('📢 BROADCAST FROM MY BOSS!', `${text}`) }).then(() => sent++).catch(() => {}); await new Promise((r) => setTimeout(r, 1500)); }
    reply(fx('📢 BROADCAST DONE', `Broadcast sent to ${sent} / ${groups.length} groups, sugoi!`));
  });

cmd({ pattern: 'shutdown', desc: 'Stop bot', category: 'owner', owner: true },
  async (ctx) => { const { reply } = ctx; if (!check(ctx)) return; await reply(fx('💤 SHUTDOWN', 'Shutting down... oyasumi!')); setTimeout(() => process.exit(0), 1000); });

cmd({ pattern: 'restart', desc: 'Restart bot', category: 'owner', owner: true },
  async (ctx) => { const { reply } = ctx; if (!check(ctx)) return; await reply(fx('🔄 RESTART', `Host: ${HOST}\nRestarting... matte, bro!`)); setTimeout(() => process.exit(0), 1000); });

cmd({ pattern: 'session', desc: 'Send SESSION_ID to your own chat', category: 'owner', owner: true },
  async (ctx) => {
    const { conn, reply } = ctx; if (!check(ctx)) return;
    const fs = require('fs'); const path = require('path');
    const creds = path.join(__dirname, '..', 'sessions', 'creds.json');
    if (!fs.existsSync(creds)) return reply(fx('😭 SESSION', 'No saved session found'));
    const me = `${conn.user.id.split(':')[0].split('@')[0]}@s.whatsapp.net`;
    try {
      const { encodeSessionId } = require('../lib/sessionLoader');
      await conn.sendMessage(me, { text: encodeSessionId(fs.readFileSync(creds)) });
    } catch {
      await conn.sendMessage(me, { text: `SESSION_ID:\n${Buffer.from(fs.readFileSync(creds)).toString('base64')}` });
    }
    reply(fx('🔐 SESSION SENT', 'Session sent to your own chat!\nNEVER share it! Delete after saving.'));
  });

// UPDATE - WORKING - HOST AUTO-DETECT ✅
cmd({ pattern: 'update', alias: ['upgrade'], desc: 'Update bot - .update check = look only', category: 'owner', owner: true },
  async (ctx) => {
    const { args, reply } = ctx; if (!check(ctx)) return;
    const { exec } = require('child_process');
    const util = require('util');
    const execAsync = util.promisify(exec);
    const run = (c, t = 90000) => execAsync(c, { cwd: require('path').join(__dirname, '..'), timeout: t });
    const short = (s) => (s || 'unknown').slice(0, 7);
    try {
      await reply(fx('🔍 UPDATE CHECK', `Host: ${HOST} ✅\nChecking for update, bro...`));
      let localSha = 'unknown';
      try { localSha = (await run('git rev-parse HEAD')).stdout.trim(); } catch {}
      const res = await fetch(`https://api.github.com/repos/${REPO}/commits/${BRANCH}`, { headers: { 'User-Agent': 'POUNDZ-MD' } });
      if (!res.ok) throw new Error(`GitHub API ${res.status} - make repo Public, bro`);
      const data = await res.json();
      const latestSha = data.sha;
      const msg = data.commit?.message || 'No message';
      if (latestSha === localSha) {
        return reply(fx('✅ UP TO DATE', `Already on latest, sugoi!\n🔖 ${short(localSha)}\n🖥️ Host: ${HOST}\n🌐 https://github.com/${REPO}`));
      }
      const change = `🔖 ${short(localSha)} -> ${short(latestSha)}\n📝 ${msg}`;
      if (args[0]?.toLowerCase() === 'check') {
        return reply(fx('🆕 UPDATE AVAILABLE', `${change}\n\nSend .update to install, bro.`));
      }
      // On Render, git pull may not work - tell correct way
      if (HOST === 'Render') {
        return reply(fx('🔄 UPDATE ON RENDER', `${change}\n\nRender does NOT allow git pull inside bot.\nDo this:\n1. Push to GitHub\n2. Render Dashboard > Manual Deploy\n\nThat will update, bro!`));
      }
      await reply(fx('⬇️ UPDATING', `${change}\n\nChotto matte... do not turn off bot!`));
      try { await run('git --version'); } catch { throw new Error(`Git not found on ${HOST}. Use ${HOST} Git Pull button.`); }
      try { await run(`git remote set-url origin https://github.com/${REPO}.git`); } catch {}
      await run(`git fetch origin ${BRANCH}`);
      await run(`git reset --hard ${latestSha}`);
      let deps = false;
      try { await run('npm install --omit=dev', 120000); deps = true; } catch { deps = false; }
      await reply(fx('✅ UPDATED', `Updated to ${short(latestSha)} ${deps ? '(deps installed)' : ''}\n🔄 Restarting now...`));
      setTimeout(() => process.exit(0), 1500);
    } catch (e) {
      console.log('[POUNDZ] update failed:', e.message);
      const fix = HOST === 'Render' ? 'Render Dashboard > Manual Deploy' : HOST === 'Panel' ? 'Panel terminal:\ngit pull origin main\nnpm install\nRestart bot' : 'git pull origin main\nnpm install\nRestart bot';
      reply(fx('❌ UPDATE FAILED', `Error: ${e.message}\n\nFix on ${HOST}:\n${fix}`));
    }
  });

cmd({ pattern: 'mode', desc: 'Mode public/private', category: 'owner', owner: true }, async (ctx) => {
  const { args, reply } = ctx; if (!check(ctx)) return;
  const m = args[0]?.toLowerCase(); if (!['public', 'private'].includes(m)) return reply(fx('⚙️ MODE', 'Use: .mode public / .mode private'));
  settings.set('mode', m); reply(fx('✅ MODE', `Mode is now *${m}*`));
});

cmd({ pattern: 'addsudo', desc: 'Add sudo', category: 'owner', owner: true }, async (ctx) => {
  const { reply, quoted, text, mek } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let target = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!target) return reply(fx('👑 ADDSUDO', 'Tag or reply: .addsudo @user'));
  let list = config.SUDO || []; if (!list.includes(target)) list.push(target); config.SUDO = list; settings.set('sudo', list);
  reply(fx('✅ SUDO ADDED', `Sudo added: @${target.split('@')[0]}`));
});

cmd({ pattern: 'delsudo', desc: 'Remove sudo', category: 'owner', owner: true }, async (ctx) => {
  const { reply, quoted, text, mek } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let target = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!target) return reply(fx('👑 DELSUDO', 'Tag or reply: .delsudo @user'));
  let list = (config.SUDO || []).filter(x => x !== target); config.SUDO = list; settings.set('sudo', list);
  reply(fx('❌ SUDO REMOVED', `Sudo removed: @${target.split('@')[0]}`));
});

cmd({ pattern: 'listsudo', desc: 'List sudo', category: 'owner', owner: true }, async (ctx) => {
  const { reply } = ctx; if (!check(ctx)) return;
  const l = config.SUDO || settings.get('sudo') || []; if (!l.length) return reply(fx('👑 SUDO LIST', 'No sudo user yet'));
  reply(fx('👑 SUDO LIST', l.map((n, i) => `${i + 1}. @${n.split('@')[0]}`).join('\n')));
});

cmd({ pattern: 'join', desc: 'Join group via link', category: 'owner', owner: true }, async (ctx) => {
  const { conn, text, reply } = ctx; if (!check(ctx)) return;
  if (!text || !text.includes('whatsapp.com')) return reply(fx('👥 JOIN', 'Usage: .join https://chat.whatsapp.com/...'));
  try { const code = text.split('/').pop().split('?')[0]; await conn.groupAcceptInvite(code); reply(fx('✅ JOINED', 'Group joined, welcome!')); } catch { reply(fx('😭 JOIN FAILED', 'Failed, link may have expired')); }
});

cmd({ pattern: 'leave', desc: 'Leave group', category: 'owner', owner: true }, async (ctx) => {
  const { conn, mek, reply } = ctx; if (!check(ctx)) return;
  if (!mek.key.remoteJid.endsWith('@g.us')) return reply(fx('👋 LEAVE', 'This only works in a group'));
  await reply(fx('👋 LEAVING', 'Leaving... sayonara!')); await conn.groupLeave(mek.key.remoteJid);
});

cmd({ pattern: 'block', desc: 'Block user', category: 'owner', owner: true }, async (ctx) => {
  const { conn, quoted, mek, text, reply } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let t = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!t) return reply(fx('🚫 BLOCK', 'Tag or reply to block'));
  await conn.updateBlockStatus(t, 'block'); reply(fx('🚫 BLOCKED', `Blocked @${t.split('@')[0]}, baka!`));
});

cmd({ pattern: 'unblock', desc: 'Unblock user', category: 'owner', owner: true }, async (ctx) => {
  const { conn, quoted, mek, text, reply } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let t = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!t) return reply(fx('✅ UNBLOCK', 'Tag or reply to unblock'));
  await conn.updateBlockStatus(t, 'unblock'); reply(fx('✅ UNBLOCKED', `Unblocked @${t.split('@')[0]}`));
});

cmd({ pattern: 'getpp', desc: 'Get profile picture', category: 'owner', owner: true }, async (ctx) => {
  const { conn, mek, quoted, reply } = ctx; if (!check(ctx)) return;
  try {
    let jid = mek.key.remoteJid; const c = mek.message?.extendedTextMessage?.contextInfo;
    if (c?.mentionedJid?.[0]) jid = c.mentionedJid[0]; else if (c?.participant) jid = c.participant; else if (quoted?.sender) jid = quoted.sender;
    const url = await conn.profilePictureUrl(jid, 'image').catch(() => null);
    if (!url) return reply(fx('😭 GETPP', 'No profile pic found, or private'));
    await conn.sendMessage(mek.key.remoteJid, { image: { url }, caption: fx('🦋 PROFILE PIC', `👤 ${jid.split('@')[0]}`) }, { quoted: mek });
  } catch { reply(fx('😭 GETPP FAILED', 'Failed to get profile pic')); }
});

cmd({ pattern: 'vv', desc: 'Open view once', category: 'owner', owner: true }, async (ctx) => {
  const { conn, mek, quoted, reply } = ctx; if (!check(ctx)) return;
  try {
    const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
    const q = quoted?.message || mek.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (!q) return reply(fx('👀 VV', 'Reply to a VV with .vv, bro'));
    const inner = q.viewOnceMessage?.message || q.viewOnceMessageV2?.message || q.viewOnceMessageV2Extension?.message || q;
    const type = Object.keys(inner)[0]; if (!type) return reply(fx('😭 VV', 'Not a VV message'));
    const stream = await downloadContentFromMessage(inner[type], type.replace('Message', ''));
    let b = Buffer.alloc(0); for await (const c of stream) b = Buffer.concat([b, c]);
    if (type.includes('image')) await conn.sendMessage(mek.key.remoteJid, { image: b, caption: fx('🔥 VV CAUGHT', 'NANI?! CAUGHT THIS RED HANDED!') }, { quoted: mek });
    else if (type.includes('video')) await conn.sendMessage(mek.key.remoteJid, { video: b, caption: fx('🔥 VV CAUGHT', 'NANI?! CAUGHT THIS RED HANDED!') }, { quoted: mek });
    else if (type.includes('audio')) await conn.sendMessage(mek.key.remoteJid, { audio: b, mimetype: 'audio/mp4' }, { quoted: mek });
    else return reply(fx('😭 VV', 'Not image or video'));
  } catch { reply(fx('😭 VV FAILED', 'VV failed. It may have been opened already.')); }
});

cmd({ pattern: 'eval', alias: ['ev', '$'], desc: 'Run JavaScript', category: 'owner', owner: true }, async (ctx) => {
  const { text, reply } = ctx; if (!check(ctx)) return;
  if (!text) return reply(fx('💻 EVAL', 'Usage: .eval 2+2'));
  try { let r = eval(text); if (typeof r !== 'string') r = require('util').inspect(r); reply(fx('✅ EVAL RESULT', `${r}`)); } catch (e) { reply(fx('❌ EVAL ERROR', `${e.message}`)); }
});

console.log(`[POUNDZ] plugins/owner.js loaded - UPDATE WORKING - HOST: ${HOST} - BOSS NOT SENSEI - EFFECTS ON ALL`);
