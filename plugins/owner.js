const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const config = require('../config');

const OWNER_NUMBER = '263776196948';
const OWNER_REPLY = `*📛 Don't you see you used owner command 📛*\n\n🦋*I only listen to bot owner or Dev Poundz*🦋`;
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
      return reply(`*POUNDZ-MD* ✨\n*SETTINGS*\n` + Object.entries(VALUES).map(([k, v]) => `• ${k}: *${s[k] || 'off'}* (${v.join(' | ')})`).join('\n') + `\n\nUsage: ${prefix}set <name> <value>`);
    }
    if (!VALUES[key]) return reply(`*POUNDZ-MD* ✨\n\nUnknown setting. Options: ${Object.keys(VALUES).join(', ')}`);
    if (!VALUES[key].includes(value)) return reply(`*POUNDZ-MD* ✨\n\nValue must be: ${VALUES[key].join(', ')}`);
    settings.set(key, value);
    reply(`*POUNDZ-MD* ✨\n\n✅ ${key} is now *${value}*, senpai!`);
  });

cmd({ pattern: 'setprefix', desc: 'Change prefix', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const p = args[0]; if (!p || p.length > 3) return reply('*POUNDZ-MD* ✨\n\nUsage: .setprefix !'); settings.set('prefix', p); reply(`*POUNDZ-MD* ✨\n\n✅ Prefix is now *${p}*`); });

cmd({ pattern: 'setbotname', desc: 'Change bot name', category: 'owner', owner: true },
  async (ctx) => { const { text, reply } = ctx; if (!check(ctx)) return; if (!text) return reply('*POUNDZ-MD* ✨\n\nUsage: .setbotname POUNDZ MD'); settings.set('botName', text); settings.set('botname', text); reply(`*POUNDZ-MD* ✨\n\n✅ Bot name is now *${text}*`); });

cmd({ pattern: 'setownername', desc: 'Change owner name', category: 'owner', owner: true },
  async (ctx) => { const { text, reply } = ctx; if (!check(ctx)) return; if (!text) return reply('*POUNDZ-MD* ✨\n\nUsage: .setownername Dev Poundz'); settings.set('ownerName', text); settings.set('ownername', text); reply(`*POUNDZ-MD* ✨\n\n✅ Owner name is now *${text}*`); });

cmd({ pattern: 'setownernumber', desc: 'Change owner number', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const n = args[0]?.replace(/[^0-9]/g, ''); if (!n) return reply('*POUNDZ-MD* ✨\n\nUsage: .setownernumber 263776196948'); settings.set('ownerNumber', n); settings.set('ownernumber', n); reply(`*POUNDZ-MD* ✨\n\n✅ Owner number is now *${n}*`); });

cmd({ pattern: 'setmode', desc: 'Change mode', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const m = args[0]?.toLowerCase(); if (!['public', 'private'].includes(m)) return reply('*POUNDZ-MD* ✨\n\nUsage: .setmode public / private'); settings.set('mode', m); reply(`*POUNDZ-MD* ✨\n\n✅ Mode is now *${m}*`); });

cmd({ pattern: 'setwelcome', desc: 'Welcome on/off', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply('*POUNDZ-MD* ✨\n\nUsage: .setwelcome on / off'); settings.set('welcome', v); reply(`*POUNDZ-MD* ✨\n\n✅ Welcome is now *${v}*`); });

cmd({ pattern: 'setgoodbye', desc: 'Goodbye on/off', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply('*POUNDZ-MD* ✨\n\nUsage: .setgoodbye on / off'); settings.set('goodbye', v); reply(`*POUNDZ-MD* ✨\n\n✅ Goodbye is now *${v}*`); });

cmd({ pattern: 'setantilink', desc: 'Antilink setting', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['off', 'delete', 'kick'].includes(v)) return reply('*POUNDZ-MD* ✨\n\nUsage: .setantilink off / delete / kick'); settings.set('antilink', v); reply(`*POUNDZ-MD* ✨\n\n✅ Antilink is now *${v}*`); });

cmd({ pattern: 'setantidelete', desc: 'Antidelete setting', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['off', 'chat', 'dm'].includes(v)) return reply('*POUNDZ-MD* ✨\n\nUsage: .setantidelete off / chat / dm'); settings.set('antidelete', v); reply(`*POUNDZ-MD* ✨\n\n✅ Antidelete is now *${v}*`); });

cmd({ pattern: 'setanticall', desc: 'Anticall on/off', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply('*POUNDZ-MD* ✨\n\nUsage: .setanticall on / off'); settings.set('anticall', v); reply(`*POUNDZ-MD* ✨\n\n✅ Anticall is now *${v}*`); });

cmd({ pattern: 'setchatbot', desc: 'Chatbot on/off', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply('*POUNDZ-MD* ✨\n\nUsage: .setchatbot on / off'); settings.set('chatbot', v); reply(`*POUNDZ-MD* ✨\n\n✅ Chatbot is now *${v}*`); });

cmd({ pattern: 'setautobio', desc: 'Autobio on/off', category: 'owner', owner: true },
  async (ctx) => { const { args, reply } = ctx; if (!check(ctx)) return; const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply('*POUNDZ-MD* ✨\n\nUsage: .setautobio on / off'); settings.set('autobio', v); reply(`*POUNDZ-MD* ✨\n\n✅ Autobio is now *${v}*`); });

cmd({ pattern: 'setlist', desc: 'List all set commands', category: 'owner', owner: true },
  async (ctx) => { const { reply, prefix } = ctx; if (!check(ctx)) return; reply(`*POUNDZ-MD* ✨\n*SET COMMANDS*\n\n${prefix}set <name> <value>\n${prefix}setprefix !\n${prefix}setbotname POUNDZ MD\n${prefix}setownername Dev Poundz\n${prefix}setownernumber 263776196948\n${prefix}setmode public/private\n${prefix}setwelcome on/off\n${prefix}setgoodbye on/off\n${prefix}setantilink off/delete/kick\n${prefix}setantidelete off/chat/dm\n${prefix}setanticall on/off\n${prefix}setchatbot on/off\n${prefix}setautobio on/off`); });

cmd({ pattern: 'broadcast', alias: ['bc'], desc: 'Send to all groups', category: 'owner', owner: true },
  async (ctx) => {
    const { conn, text, reply } = ctx; if (!check(ctx)) return;
    if (!text) return reply('*POUNDZ-MD* ✨\n\nUsage: .broadcast Hello minna-san!');
    const groups = Object.keys(await conn.groupFetchAllParticipating());
    let sent = 0;
    for (const id of groups) { await conn.sendMessage(id, { text: `*POUNDZ-MD* 📢✨\n*BROADCAST FROM SENSEI!*\n\n${text}` }).then(() => sent++).catch(() => {}); await new Promise((r) => setTimeout(r, 1500)); }
    reply(`*POUNDZ-MD* ✨\n\n📢 Broadcast sent to ${sent} / ${groups.length} groups, sugoi!`);
  });

cmd({ pattern: 'shutdown', desc: 'Stop bot', category: 'owner', owner: true },
  async (ctx) => { const { reply } = ctx; if (!check(ctx)) return; await reply('*POUNDZ-MD* ✨\n\n💤 Shutting down... oyasumi!'); setTimeout(() => process.exit(0), 1000); });

cmd({ pattern: 'restart', desc: 'Restart bot', category: 'owner', owner: true },
  async (ctx) => { const { reply } = ctx; if (!check(ctx)) return; await reply('*POUNDZ-MD* ✨\n\n🔄 Restarting... matte, senpai!'); setTimeout(() => process.exit(0), 1000); });

cmd({ pattern: 'session', desc: 'Send SESSION_ID to your own chat', category: 'owner', owner: true },
  async (ctx) => {
    const { conn, reply } = ctx; if (!check(ctx)) return;
    const fs = require('fs'); const path = require('path');
    const creds = path.join(__dirname, '..', 'sessions', 'creds.json');
    if (!fs.existsSync(creds)) return reply('*POUNDZ-MD* 😭\n\nNo saved session found');
    const me = `${conn.user.id.split(':')[0].split('@')[0]}@s.whatsapp.net`;
    try {
      const { encodeSessionId } = require('../lib/sessionLoader');
      await conn.sendMessage(me, { text: encodeSessionId(fs.readFileSync(creds)) });
    } catch {
      // Fallback - send raw creds as base64 if encoder missing
      await conn.sendMessage(me, { text: `SESSION_ID:\n${Buffer.from(fs.readFileSync(creds)).toString('base64')}` });
    }
    reply('*POUNDZ-MD* ✨\n\n🔐 Session sent to your own chat!\nNEVER share it! Delete after saving.');
  });

// UPDATE - WORKING - does not depend on lib/updater.js
cmd({ pattern: 'update', alias: ['upgrade'], desc: 'Update bot - .update check = look only', category: 'owner', owner: true },
  async (ctx) => {
    const { args, reply } = ctx; if (!check(ctx)) return;
    const { exec } = require('child_process');
    const util = require('util');
    const execAsync = util.promisify(exec);
    const run = (c, t = 90000) => execAsync(c, { cwd: require('path').join(__dirname, '..'), timeout: t });
    const short = (s) => (s || 'unknown').slice(0, 7);
    try {
      await reply(`*POUNDZ-MD* ✨\n\n🔍 Checking for update, senpai...`);
      let localSha = 'unknown';
      try { localSha = (await run('git rev-parse HEAD')).stdout.trim(); } catch {}
      // GitHub check
      const res = await fetch(`https://api.github.com/repos/${REPO}/commits/${BRANCH}`, { headers: { 'User-Agent': 'POUNDZ-MD' } });
      if (!res.ok) throw new Error(`GitHub API ${res.status} - make repo Public, senpai`);
      const data = await res.json();
      const latestSha = data.sha;
      const msg = data.commit?.message || 'No message';
      if (latestSha === localSha) {
        return reply(`*POUNDZ-MD* ✨\n\n✅ Already on latest, sugoi!\n🔖 ${short(localSha)}\n🌐 https://github.com/${REPO}`);
      }
      const change = `🔖 ${short(localSha)} -> ${short(latestSha)}\n📝 ${msg}`;
      if (args[0]?.toLowerCase() === 'check') {
        return reply(`*POUNDZ-MD* ✨\n\n🆕 Update available!\n\n${change}\n\nSend .update to install, senpai.`);
      }
      await reply(`*POUNDZ-MD* ✨\n\n⬇️ Updating...\n\n${change}\n\nChotto matte... do not turn off bot!`);
      // TRUE UPDATE - fetch + reset + install
      try { await run('git --version'); } catch { throw new Error('Git not found on panel. Use panel Git Pull button.'); }
      try { await run(`git remote set-url origin https://github.com/${REPO}.git`); } catch {}
      await run(`git fetch origin ${BRANCH}`);
      await run(`git reset --hard ${latestSha}`);
      let deps = false;
      try { await run('npm install --omit=dev', 120000); deps = true; } catch { deps = false; }
      await reply(`*POUNDZ-MD* ✨\n\n✅ Updated to ${short(latestSha)} ${deps ? '(deps installed)' : ''}\n🔄 Restarting now...`);
      setTimeout(() => process.exit(0), 1500);
    } catch (e) {
      console.log('[POUNDZ] update failed:', e.message);
      reply(`*POUNDZ-MD* 😭\n\n❌ Update failed: ${e.message}\n\nFix on panel terminal:\ngit pull origin main\nnpm install\nRestart bot`);
    }
  });

cmd({ pattern: 'mode', desc: 'Mode public/private', category: 'owner', owner: true }, async (ctx) => {
  const { args, reply } = ctx; if (!check(ctx)) return;
  const m = args[0]?.toLowerCase(); if (!['public', 'private'].includes(m)) return reply('*POUNDZ-MD* ✨\n\nUse: .mode public / .mode private');
  settings.set('mode', m); reply(`*POUNDZ-MD* ✨\n\n✅ Mode is now *${m}*`);
});

cmd({ pattern: 'addsudo', desc: 'Add sudo', category: 'owner', owner: true }, async (ctx) => {
  const { reply, quoted, text, mek } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let target = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!target) return reply('*POUNDZ-MD* ✨\n\nTag or reply: .addsudo @user');
  let list = config.SUDO || []; if (!list.includes(target)) list.push(target); config.SUDO = list; settings.set('sudo', list);
  reply(`*POUNDZ-MD* ✨\n\n✅ Sudo added: @${target.split('@')[0]}`);
});

cmd({ pattern: 'delsudo', desc: 'Remove sudo', category: 'owner', owner: true }, async (ctx) => {
  const { reply, quoted, text, mek } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let target = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!target) return reply('*POUNDZ-MD* ✨\n\nTag or reply: .delsudo @user');
  let list = (config.SUDO || []).filter(x => x !== target); config.SUDO = list; settings.set('sudo', list);
  reply(`*POUNDZ-MD* ✨\n\n❌ Sudo removed: @${target.split('@')[0]}`);
});

cmd({ pattern: 'listsudo', desc: 'List sudo', category: 'owner', owner: true }, async (ctx) => {
  const { reply } = ctx; if (!check(ctx)) return;
  const l = config.SUDO || settings.get('sudo') || []; if (!l.length) return reply('*POUNDZ-MD* ✨\n\nNo sudo user yet');
  reply(`*POUNDZ-MD* ✨\n*👑 SUDO LIST*\n\n${l.map((n, i) => `${i + 1}. @${n.split('@')[0]}`).join('\n')}`);
});

cmd({ pattern: 'join', desc: 'Join group via link', category: 'owner', owner: true }, async (ctx) => {
  const { conn, text, reply } = ctx; if (!check(ctx)) return;
  if (!text || !text.includes('whatsapp.com')) return reply('*POUNDZ-MD* ✨\n\nUsage: .join https://chat.whatsapp.com/...');
  try { const code = text.split('/').pop().split('?')[0]; await conn.groupAcceptInvite(code); reply('*POUNDZ-MD* ✨\n\n✅ Group joined, yokoso!'); } catch { reply('*POUNDZ-MD* 😭\n\nFailed, link may have expired'); }
});

cmd({ pattern: 'leave', desc: 'Leave group', category: 'owner', owner: true }, async (ctx) => {
  const { conn, mek, reply } = ctx; if (!check(ctx)) return;
  if (!mek.key.remoteJid.endsWith('@g.us')) return reply('*POUNDZ-MD* ✨\n\nThis only works in a group');
  await reply('*POUNDZ-MD* ✨\n\n👋 Leaving... sayonara!'); await conn.groupLeave(mek.key.remoteJid);
});

cmd({ pattern: 'block', desc: 'Block user', category: 'owner', owner: true }, async (ctx) => {
  const { conn, quoted, mek, text, reply } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let t = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!t) return reply('*POUNDZ-MD* ✨\n\nTag or reply to block');
  await conn.updateBlockStatus(t, 'block'); reply(`*POUNDZ-MD* ✨\n\n🚫 Blocked @${t.split('@')[0]}, baka!`);
});

cmd({ pattern: 'unblock', desc: 'Unblock user', category: 'owner', owner: true }, async (ctx) => {
  const { conn, quoted, mek, text, reply } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let t = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!t) return reply('*POUNDZ-MD* ✨\n\nTag or reply to unblock');
  await conn.updateBlockStatus(t, 'unblock'); reply(`*POUNDZ-MD* ✨\n\n✅ Unblocked @${t.split('@')[0]}`);
});

cmd({ pattern: 'getpp', desc: 'Get profile picture', category: 'owner', owner: true }, async (ctx) => {
  const { conn, mek, quoted, reply } = ctx; if (!check(ctx)) return;
  try {
    let jid = mek.key.remoteJid; const c = mek.message?.extendedTextMessage?.contextInfo;
    if (c?.mentionedJid?.[0]) jid = c.mentionedJid[0]; else if (c?.participant) jid = c.participant; else if (quoted?.sender) jid = quoted.sender;
    const url = await conn.profilePictureUrl(jid, 'image').catch(() => null);
    if (!url) return reply('*POUNDZ-MD* 😭\n\nNo profile pic found, or private');
    await conn.sendMessage(mek.key.remoteJid, { image: { url }, caption: `*POUNDZ-MD* ✨\n🦋 Profile Pic\n👤 ${jid.split('@')[0]}` }, { quoted: mek });
  } catch { reply('*POUNDZ-MD* 😭\n\nFailed to get profile pic'); }
});

cmd({ pattern: 'vv', desc: 'Open view once', category: 'owner', owner: true }, async (ctx) => {
  const { conn, mek, quoted, reply } = ctx; if (!check(ctx)) return;
  try {
    const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
    const q = quoted?.message || mek.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (!q) return reply('*POUNDZ-MD* ✨\n\nReply to a VV with .vv, senpai');
    const inner = q.viewOnceMessage?.message || q.viewOnceMessageV2?.message || q.viewOnceMessageV2Extension?.message || q;
    const type = Object.keys(inner)[0]; if (!type) return reply('*POUNDZ-MD* 😭\n\nNot a VV message');
    const stream = await downloadContentFromMessage(inner[type], type.replace('Message', ''));
    let b = Buffer.alloc(0); for await (const c of stream) b = Buffer.concat([b, c]);
    if (type.includes('image')) await conn.sendMessage(mek.key.remoteJid, { image: b, caption: '*POUNDZ-MD* 🔥\n`NANI?! CAUGHT THIS RED HANDED!`' }, { quoted: mek });
    else if (type.includes('video')) await conn.sendMessage(mek.key.remoteJid, { video: b, caption: '*POUNDZ-MD* 🔥\n`NANI?! CAUGHT THIS RED HANDED!`' }, { quoted: mek });
    else if (type.includes('audio')) await conn.sendMessage(mek.key.remoteJid, { audio: b, mimetype: 'audio/mp4' }, { quoted: mek });
    else return reply('*POUNDZ-MD* 😭\n\nNot image or video');
  } catch { reply('*POUNDZ-MD* 😭\n\nVV failed. It may have been opened already.'); }
});

cmd({ pattern: 'eval', alias: ['ev', '$'], desc: 'Run JavaScript', category: 'owner', owner: true }, async (ctx) => {
  const { text, reply } = ctx; if (!check(ctx)) return;
  if (!text) return reply('*POUNDZ-MD* ✨\n\nUsage: .eval 2+2');
  try { let r = eval(text); if (typeof r !== 'string') r = require('util').inspect(r); reply(`*POUNDZ-MD* ✨\n\n✅ Result:\n${r}`); } catch (e) { reply(`*POUNDZ-MD* 😭\n\n❌ Error:\n${e.message}`); }
});

console.log('[POUNDZ] plugins/owner.js loaded - UPDATE WORKING - ANIME MODE');
