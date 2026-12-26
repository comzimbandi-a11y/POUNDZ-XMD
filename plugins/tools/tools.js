 // plugins/tools/tools.js - POUNDZ-MD - FIXED PATHS ../../
const registry = require('../../lib/registry');
const settings = require('../../lib/settings');
const config = require('../../config');
const { num, extractUrl } = require('../../lib/utils');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
registry.command({ pattern: 'ping', aliases: ['speed','p'], desc: 'Ping', category: 'tools', run: async (ctx) => {
  const { reply } = ctx;
  const t1 = Date.now();
  await reply(box('🏓 PING', [`Testing...`]));
  return reply(box('🏓 PONG', [`⚡ Speed: ${Date.now()-t1}ms`, `🤖 POUNDZ-MD Online ✅`]));
}});
registry.command({ pattern: 'getpp', aliases: ['pp','profilepic'], desc: 'Get PP', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, sender, quoted } = ctx;
  try {
    const jid = quoted?.key?.participant || sender;
    const url = await conn.profilePictureUrl(jid, 'image').catch(() => null);
    if (!url) return reply(box('🖼️ PP', [`No profile pic.`]));
    await conn.sendMessage(from, { image: { url }, caption: `🖼️ PP +${num(jid)}` }, { quoted: ctx.mek });
  } catch (e) { return reply(box('❌ PP', [`Failed: ${e.message}`])); }
}});
registry.command({ pattern: 'gitclone', aliases: ['git','clone'], desc: 'Clone repo', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, text } = ctx;
  const url = extractUrl(text) || text.trim();
  if (!url.includes('github.com')) return reply(box('📦 GIT', [`Usage: .gitclone <github link>`]));
  try {
    const m = url.match(/github\.com\/([^\/]+)\/([^\/\s]+)/i);
    if (!m) return reply(box('❌ GIT', [`Invalid link`]));
    const zip = `https://api.github.com/repos/${m[1]}/${m[2].replace('.git','')}/zipball`;
    await conn.sendMessage(from, { document: { url: zip }, fileName: `${m[2]}.zip`, mimetype: 'application/zip', caption: `📦 ${m[1]}/${m[2]}` }, { quoted: ctx.mek });
  } catch (e) { return reply(box('❌ GIT', [`Failed: ${e.message}`])); }
}});
registry.command({ pattern: 'tts', aliases: ['say'], desc: 'TTS', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, text } = ctx;
  if (!text) return reply(box('🔊 TTS', [`Usage: .tts <text>`]));
  try {
    const url = `https://api.streamelements.com/kappa/v2/speech?voice=Brian&text=${encodeURIComponent(text.slice(0,200))}`;
    await conn.sendMessage(from, { audio: { url }, mimetype: 'audio/mpeg', ptt: true }, { quoted: ctx.mek });
  } catch (e) { return reply(box('❌ TTS', [`Failed: ${e.message}`])); }
}});
registry.command({ pattern: 'toimg', desc: 'Sticker to img', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, quoted, mek } = ctx;
  try {
    if (!quoted?.message?.stickerMessage) return reply(box('🖼️ TOIMG', [`Reply to a sticker.`]));
    const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
    const stream = await downloadContentFromMessage(quoted.message.stickerMessage, 'sticker');
    let buf = Buffer.from([]);
    for await (const c of stream) buf = Buffer.concat([buf, c]);
    await conn.sendMessage(from, { image: buf, caption: '🖼️ Done' }, { quoted: mek });
  } catch (e) { return reply(box('❌ TOIMG', [`Failed: ${e.message}`])); }
}});
registry.command({ pattern: 'calc', aliases: ['calculator'], desc: 'Calc', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('🧮 CALC', [`Usage: .calc 2+2*5`]));
  try {
    if (!/^[0-9+\-*/().\s]+$/.test(text)) return reply(box('❌ CALC', [`Only numbers + - * / ( )`]));
    return reply(box('🧮 CALC', [`${text} = ${Function(`return (${text})`)()}`]));
  } catch { return reply(box('❌ CALC', [`Invalid: ${text}`])); }
}});
console.log('[POUNDZ] plugins/tools/tools.js loaded - FIXED');
