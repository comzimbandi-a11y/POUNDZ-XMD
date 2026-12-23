const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const config = require('../config');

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
  async ({ args, reply, prefix }) => {
    const [key, value] = [args[0]?.toLowerCase(), args[1]?.toLowerCase()];
    if (!key) {
      const s = settings.all();
      return reply('*Settings*\n' + Object.entries(VALUES).map(([k, v]) => `• ${k}: *${s[k]}*  (${v.join(' | ')})`).join('\n') + `\n\nUsage: ${prefix}set <name> <value>`);
    }
    if (!VALUES[key]) return reply(`Unknown setting. Options are: ${Object.keys(VALUES).join(', ')}`);
    if (!VALUES[key].includes(value)) return reply(`The value must be one of: ${VALUES[key].join(', ')}`);
    settings.set(key, value);
    reply(`✅ ${key} is now set to *${value}*`);
  });

cmd({ pattern: 'setprefix', desc: 'Change the command prefix', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const p = args[0];
    if (!p || p.length > 3) return reply('Please provide a prefix of 1 to 3 characters, for example .setprefix !');
    settings.set('prefix', p);
    reply(`✅ The prefix is now *${p}*`);
  });

cmd({ pattern: 'setbotname', desc: 'Change bot name', category: 'owner', owner: true },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .setbotname POUNDZ MD');
    settings.set('botName', text);
    settings.set('botname', text);
    reply(`✅ The bot name is now *${text}*`);
  });

cmd({ pattern: 'setownername', desc: 'Change owner name', category: 'owner', owner: true },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .setownername Dev Poundz');
    settings.set('ownerName', text);
    settings.set('ownername', text);
    reply(`✅ The owner name is now *${text}*`);
  });

cmd({ pattern: 'setownernumber', desc: 'Change owner number', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const n = args[0]?.replace(/[^0-9]/g, '');
    if (!n) return reply('Usage: .setownernumber 263776196948');
    settings.set('ownerNumber', n);
    settings.set('ownernumber', n);
    reply(`✅ The owner number is now *${n}*`);
  });

cmd({ pattern: 'setmode', desc: 'Change mode', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const m = args[0]?.toLowerCase();
    if (!['public', 'private'].includes(m)) return reply('Usage: .setmode public / private');
    settings.set('mode', m);
    reply(`✅ The mode is now *${m}*`);
  });

cmd({ pattern: 'setwelcome', desc: 'Welcome on or off', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(v)) return reply('Usage: .setwelcome on / off');
    settings.set('welcome', v);
    reply(`✅ Welcome is now *${v}*`);
  });

cmd({ pattern: 'setgoodbye', desc: 'Goodbye on or off', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(v)) return reply('Usage: .setgoodbye on / off');
    settings.set('goodbye', v);
    reply(`✅ Goodbye is now *${v}*`);
  });

cmd({ pattern: 'setantilink', desc: 'Antilink setting', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['off', 'delete', 'kick'].includes(v)) return reply('Usage: .setantilink off / delete / kick');
    settings.set('antilink', v);
    reply(`✅ Antilink is now *${v}*`);
  });

cmd({ pattern: 'setantidelete', desc: 'Antidelete setting', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['off', 'chat', 'dm'].includes(v)) return reply('Usage: .setantidelete off / chat / dm');
    settings.set('antidelete', v);
    reply(`✅ Antidelete is now *${v}*`);
  });

cmd({ pattern: 'setanticall', desc: 'Anticall on or off', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(v)) return reply('Usage: .setanticall on / off');
    settings.set('anticall', v);
    reply(`✅ Anticall is now *${v}*`);
  });

cmd({ pattern: 'setchatbot', desc: 'Chatbot on or off', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(v)) return reply('Usage: .setchatbot on / off');
    settings.set('chatbot', v);
    reply(`✅ Chatbot is now *${v}*`);
  });

cmd({ pattern: 'setautobio', desc: 'Autobio on or off', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(v)) return reply('Usage: .setautobio on / off');
    settings.set('autobio', v);
    reply(`✅ Autobio is now *${v}*`);
  });

cmd({ pattern: 'setlist', desc: 'List all set commands', category: 'owner', owner: true },
  async ({ reply, prefix }) => {
    reply(`SET COMMANDS\n\n${prefix}set <name> <value>\n${prefix}setprefix !\n${prefix}setbotname POUNDZ MD\n${prefix}setownername Dev Poundz\n${prefix}setownernumber 263776196948\n${prefix}setmode public/private\n${prefix}setwelcome on/off\n${prefix}setgoodbye on/off\n${prefix}setantilink off/delete/kick\n${prefix}setantidelete off/chat/dm\n${prefix}setanticall on/off\n${prefix}setchatbot on/off\n${prefix}setautobio on/off`);
  });

cmd({ pattern: 'broadcast', desc: 'Send a message to all groups', category: 'owner', owner: true },
  async ({ conn, text, reply }) => {
    if (!text) return reply('Please provide a message to broadcast.');
    const groups = Object.keys(await conn.groupFetchAllParticipating());
    let sent = 0;
    for (const id of groups) {
      await conn.sendMessage(id, { text: `📢 Broadcast\n\n${text}` }).then(() => sent++).catch(() => {});
      await new Promise((r) => setTimeout(r, 1500));
    }
    reply(`📢 Message sent to ${sent} out of ${groups.length} groups.`);
  });

cmd({ pattern: 'shutdown', desc: 'Stop the bot', category: 'owner', owner: true },
  async ({ reply }) => { await reply('🛑 Shutting down...'); process.exit(0); });

cmd({ pattern: 'restart', desc: 'Restart bot', category: 'owner', owner: true },
  async ({ reply }) => { await reply('🔄 Restarting...'); setTimeout(() => process.exit(0), 1000); });

cmd({ pattern: 'session', desc: 'Send your SESSION_ID to the bot chat (keep it secret)', category: 'owner', owner: true },
  async ({ conn, reply }) => {
    const fs = require('fs');
    const path = require('path');
    const { encodeSessionId } = require('../lib/sessionLoader');
    const creds = path.join(__dirname, '..', 'sessions', 'creds.json');
    if (!fs.existsSync(creds)) return reply('No saved session was found.');
    const me = `${conn.user.id.split(':')[0].split('@')[0]}@s.whatsapp.net`;
    await conn.sendMessage(me, { text: encodeSessionId(fs.readFileSync(creds)) });
    reply('🔐 The session has been sent to your own chat. It is a full login: never share it, and please delete the message after saving it.');
  });

cmd({ pattern: 'update', alias: ['upgrade'], desc: 'Install the latest version (.update check means look only)', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const updater = require('../lib/updater');
    const short = (s) => (s || 'unknown').slice(0, 7);
    const v = (x) => (x ? `v${x}` : 'unknown');
    try {
      const info = await updater.checkUpdate();
      if (!info.hasUpdate) {
        return reply(`✅ You are already on the latest version\n📦 ${v(info.currentVersion)} (${short(info.current)})`);
      }
      const change = `📦 ${v(info.currentVersion)} to ${v(info.latestVersion)}\n🔖 ${short(info.current)} to ${short(info.latest.sha)}\n📝 ${info.latest.message}`;
      if (args[0]?.toLowerCase() === 'check') {
        return reply(`🆕 An update is available\n\n${change}\n\nSend .update to install it.`);
      }
      await reply(`⬇️ Updating...\n\n${change}`);
      const r = await updater.applyUpdate(info.latest);
      await reply(`✅ Updated to ${v(r.newVersion)}${r.depsInstalled ? ' (dependencies reinstalled)' : ''}\nRestarting...`);
      setTimeout(() => process.exit(0), 1500);
    } catch (e) {
      reply(`❌ Update failed: ${e.message}`);
    }
  });

cmd({ pattern: 'mode', desc: 'Set mode public or private', category: 'owner', owner: true }, async ({ args, reply }) => {
  const m = args[0]?.toLowerCase(); if (!['public', 'private'].includes(m)) return reply('Use: .mode public / .mode private');
  settings.set('mode', m); reply(`✅ The mode is now *${m}*`);
});

cmd({ pattern: 'addsudo', desc: 'Add sudo', category: 'owner', owner: true }, async ({ reply, quoted, text, mek }) => {
  const ctx = mek.message?.extendedTextMessage?.contextInfo;
  let target = ctx?.mentionedJid?.[0] || ctx?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!target) return reply('Please tag or reply: .addsudo @user');
  let list = config.SUDO || []; if (!list.includes(target)) list.push(target); config.SUDO = list; settings.set('sudo', list);
  reply(`✅ Sudo added: @${target.split('@')[0]}`);
});

cmd({ pattern: 'delsudo', desc: 'Remove sudo', category: 'owner', owner: true }, async ({ reply, quoted, text, mek }) => {
  const ctx = mek.message?.extendedTextMessage?.contextInfo;
  let target = ctx?.mentionedJid?.[0] || ctx?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!target) return reply('Please tag or reply: .delsudo @user');
  let list = (config.SUDO || []).filter(x => x !== target); config.SUDO = list; settings.set('sudo', list);
  reply(`❌ Sudo removed: @${target.split('@')[0]}`);
});

cmd({ pattern: 'listsudo', desc: 'List sudo', category: 'owner', owner: true }, async ({ reply }) => {
  const l = config.SUDO || settings.get('sudo') || []; if (!l.length) return reply('There is no sudo user yet');
  reply(`👑 SUDO LIST\n\n${l.map((n, i) => `${i + 1}. @${n.split('@')[0]}`).join('\n')}`);
});

cmd({ pattern: 'join', desc: 'Join group via link', category: 'owner', owner: true }, async ({ conn, text, reply }) => {
  if (!text || !text.includes('whatsapp.com')) return reply('Please send a link: .join https://chat.whatsapp.com/...');
  try { const code = text.split('/').pop(); await conn.groupAcceptInvite(code); reply('✅ Group joined'); } catch { reply('❌ Failed. The link may have expired.'); }
});

cmd({ pattern: 'leave', desc: 'Leave group', category: 'owner', owner: true }, async ({ conn, mek, reply }) => {
  if (!mek.key.remoteJid.endsWith('@g.us')) return reply('This command only works in a group');
  await reply('👋 Leaving...'); await conn.groupLeave(mek.key.remoteJid);
});

cmd({ pattern: 'block', desc: 'Block user', category: 'owner', owner: true }, async ({ conn, quoted, mek, text, reply }) => {
  const ctx = mek.message?.extendedTextMessage?.contextInfo;
  let t = ctx?.mentionedJid?.[0] || ctx?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!t) return reply('Please tag or reply to block a user');
  await conn.updateBlockStatus(t, 'block'); reply(`🚫 Blocked @${t.split('@')[0]}`);
});

cmd({ pattern: 'unblock', desc: 'Unblock user', category: 'owner', owner: true }, async ({ conn, quoted, mek, text, reply }) => {
  const ctx = mek.message?.extendedTextMessage?.contextInfo;
  let t = ctx?.mentionedJid?.[0] || ctx?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!t) return reply('Please tag or reply to unblock a user');
  await conn.updateBlockStatus(t, 'unblock'); reply(`✅ Unblocked @${t.split('@')[0]}`);
});

cmd({ pattern: 'getpp', desc: 'Get profile picture', category: 'owner', owner: true }, async ({ conn, mek, quoted, reply }) => {
  try {
    let jid = mek.key.remoteJid; const ctx = mek.message?.extendedTextMessage?.contextInfo;
    if (ctx?.mentionedJid?.[0]) jid = ctx.mentionedJid[0]; else if (ctx?.participant) jid = ctx.participant; else if (quoted?.sender) jid = quoted.sender;
    const url = await conn.profilePictureUrl(jid, 'image').catch(() => null);
    if (!url) return reply('❌ No profile picture found, or the profile is private');
    await conn.sendMessage(mek.key.remoteJid, { image: { url }, caption: `🦋 Profile Picture\n👤 ${jid.split('@')[0]}` }, { quoted: mek });
  } catch { reply('❌ Failed to get the profile picture'); }
});

cmd({ pattern: 'vv', desc: 'Open view once', category: 'owner', owner: true }, async ({ conn, mek, quoted, reply }) => {
  try {
    const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
    const q = quoted?.message || mek.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (!q) return reply('Please reply to a view once message with .vv');
    const inner = q.viewOnceMessage?.message || q.viewOnceMessageV2?.message || q.viewOnceMessageV2Extension?.message || q;
    const type = Object.keys(inner)[0]; if (!type) return reply('❌ This is not a view once message');
    const stream = await downloadContentFromMessage(inner[type], type.replace('Message', ''));
    let b = Buffer.alloc(0); for await (const c of stream) b = Buffer.concat([b, c]);
    if (type.includes('image')) await conn.sendMessage(mek.key.remoteJid, { image: b, caption: '🦋 VV Opened - POUNDZ MD' }, { quoted: mek });
    else if (type.includes('video')) await conn.sendMessage(mek.key.remoteJid, { video: b, caption: '🦋 VV Opened - POUNDZ MD' }, { quoted: mek });
    else if (type.includes('audio')) await conn.sendMessage(mek.key.remoteJid, { audio: b, mimetype: 'audio/mp4' }, { quoted: mek });
    else return reply('❌ This is not an image or video');
  } catch { reply('❌ View Once failed. It may have been opened already.'); }
});

cmd({ pattern: 'eval', alias: ['ev', '$'], desc: 'Run JavaScript (owner only)', category: 'owner', owner: true }, async ({ text, reply }) => {
  if (!text) return reply('Please type code: .eval 2+2');
  try { let r = eval(text); if (typeof r !== 'string') r = require('util').inspect(r); reply(`✅ Result:\n${r}`); } catch (e) { reply(`❌ Error:\n${e.message}`); }
});

console.log('[POUNDZ] plugins/owner.js loaded');
