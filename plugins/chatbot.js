// plugins/chatbot.js - POUNDZ-MD - FIXED - DIRECT ONLY - NO API - NO 2 - NO SHORTCUTS - CONSOLE LOG
const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const { ytSearch, ytdlp } = require('../lib/direct');
const { num } = require('../lib/utils');

const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
const chatbotMemory = {};

async function getSongDirect(name) {
  try {
    const res = await ytSearch(name);
    if (!res.length) return null;
    const v = res[0];
    const buf = await ytdlp(v.url, true).catch(() => null);
    if (!buf || buf.length < 1000) return { link: v.url, title: v.title };
    return { audio: buf, title: v.title, link: v.url };
  } catch { return null; }
}

async function chatbotReply(text, jid = 'user') {
  const t = String(text || '').toLowerCase().trim();
  if (!chatbotMemory[jid]) { if (Object.keys(chatbotMemory).length > 200) delete chatbotMemory[Object.keys(chatbotMemory)[0]]; chatbotMemory[jid] = { name: '', lastAsked: '' }; }
  const m = chatbotMemory[jid];
  const songM = t.match(/(?:give me|send me|play|i want).*(?:song|music)\s+(.+)/) || t.match(/^(?:song|play)\s+(.+)/);
  if (songM && songM[1] && songM[1].length > 1) { const songName = songM[1].replace(/please/g, '').trim(); return { text: `🎵 Getting "${songName}" for you directly now - POUNDZ-MD is searching YouTube directly with no API, please wait a few seconds for your song`, song: songName }; }
  if (t.startsWith('my name is ') || t.startsWith('i am ') || t.startsWith("i'm ")) { const name = text.split(/my name is |i am |i'm /i)[1]?.trim().split(' ')[0]; if (name) { m.name = name; return { text: `Nice to meet you ${name} ❤️ I am POUNDZ AI, made by Dev Poundz, and I will remember your name for our chat today` }; } }
  if (t.includes('my name') && m.name) return { text: `Your name is ${m.name}, I remember you ❤️ POUNDZ AI never forgets friends, tell me what you want to do today` };
  if (/^(hi|hello|hie|hey|sup|yo|mhoro|makadii)$/.test(t)) return { text: `👋 Hey ${m.name || 'bro'}! I am good and running fast on POUNDZ-MD, how can I help you today with school, music, or chat` };
  if (t.includes('how are you')) return { text: `😊 I am good, running fast on POUNDZ-MD ⚡ Hope you are good too bro, tell me what you need and I will help you now` };
  if (t.includes('who are you')) return { text: `🤖 I am POUNDZ AI - like Meta AI but for WhatsApp, made by Dev Poundz 👑 Ask me anything, I can chat, joke, or help with school` };
  if (t.includes('who made you') || t.includes('who created you')) return { text: `👑 Dev Poundz made me - 263776196948 - He is the fastest bot maker in Zimbabwe, type .owner to get his contact and support` };
  if (t.includes('bye') || t.includes('good night')) return { text: `👋 Bye ${m.name || 'bro'}, take care and sleep well - I will be here when you come back, POUNDZ AI never sleeps for you` };
  if (t.includes('thank')) return { text: `😊 Anytime bro, you are welcome - POUNDZ AI is always here to help you, just ask me anything anytime you need help` };
  if (t.includes('help')) return { text: `🆘 I got you bro - I can help with school, business, love advice, code, jokes, or just chat - Tell me what you need and I will help you now` };
  if (t.includes('shona') || t.includes('mhoro') || t.includes('makadii')) return { text: `🇿🇼 Mhoro ${m.name || 'bro'}! Ndiri bho, iwe wakadii? Taura Shona, I understand Shona well, taura zvako nditeerere` };
  if (t.includes('joke') || t.includes('funny')) { const j = [`😂 Why did chicken cross road? To see POUNDZ-MD, fastest bot in Zimbabwe 😂 Hope you laughed bro, want another joke?`, `😂 What do you call a fake noodle? An impasta! 😂 That one always makes me laugh, tell me if you want another joke`, `😂 Why did phone go to school? To get smarter, like you bro 😂 You are smart, keep learning every day`]; return { text: j[Math.floor(Math.random() * j.length)] }; }
  if (t.includes('time')) return { text: `🕑 Harare time now is: ${new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Harare', hour: '2-digit', minute: '2-digit' })} - POUNDZ-MD uses Harare time, GMT+2, check your watch bro` };
  if (t.includes('date') || t.includes('today')) return { text: `📅 Today is: ${new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Harare', day: '2-digit', month: 'long', year: 'numeric' })} - POUNDZ-MD uses Harare date, hope your day is going well bro` };
  if (t.includes('owner') || t.includes('poundz')) return { text: `👑 My Boss is Dev Poundz - 263776196948 - Type .owner to get his contact, he is the fastest bot maker in Zimbabwe` };
  if (t.includes('menu') || t.includes('command')) return { text: `📜 Type .menu to see all commands - POUNDZ-MD has 580 commands, type .menu and choose what you want to use today` };
  const mathM = t.match(/(\d+)\s*([+\-*/x])\s*(\d+)/);
  if (mathM) { const a = Number(mathM[1]), b = Number(mathM[3]); const op = mathM[2]; const ans = op === '+' ? a + b : op === '-' ? a - b : op === '*' || op === 'x' ? a * b : b !== 0 ? (a / b).toFixed(2) : 'infinity'; return { text: `🧮 ${a} ${op} ${b} = ${ans} ✅ - POUNDZ AI calculated this for you correctly, ask me another maths question if you want` }; }
  if (t.includes('love')) return { text: `❤️ Love is beautiful bro - Be honest, be kind, and communicate well - POUNDZ AI says true love needs patience, respect, and time, tell me more about your story` };
  if (t.includes('school') || t.includes('study') || t.includes('exam')) return { text: `📚 School is important bro - Study a little every day, ask questions, and revise past papers - Tell me your subject and topic and I will explain it simply for you` };
  if (t.includes('business') || t.includes('money')) return { text: `💰 Business needs plan, customers, and consistency - Start small, save money, and serve people well - Tell me your business idea and I will give you steps to grow it` };
  if (t.includes('code') || t.includes('javascript') || t.includes('python')) return { text: `💻 Code is fun bro - Tell me what you want to build in JavaScript or Python and I will explain it step by step with simple examples for you` };
  return { text: `🤖 Got it bro - "${text}" - That is interesting and I hear you clearly - If you want, I can explain it, give you ideas, or just chat about it with you now` };
}

cmd({ pattern: 'chatbot', desc: 'Chatbot on/off', category: 'owner' }, async (ctx) => {
  const v = (ctx.args[0] || '').toLowerCase();
  if (!['on', 'off'].includes(v)) return ctx.reply(box('🤖 CHATBOT', [`📊 Current chatbot mode is: ${settings.get('chatbot') || 'off'} - This is the global chatbot setting for POUNDZ-MD bot`, `⌨️ Usage is: .chatbot on OR .chatbot off - Example: .chatbot on - Choose on to let POUNDZ AI reply to chats, off to stop it`])); 
  settings.set('chatbot', v); ctx.reply(box('🤖 CHATBOT CHANGED', [`✅ Chatbot mode is now: ${v.toUpperCase()} - POUNDZ-MD has updated it successfully for all chats globally`, `🤖 POUNDZ AI will now: ${v === 'on' ? 'reply to messages when you tag bot in group or DM bot directly' : 'not reply automatically, only commands will work now'}`])); 
});

async function chatbotHook(ctx) {
  try {
    if (!isOn(settings.get('chatbot'))) return;
    const { conn, m, body, isGroup, from } = ctx;
    if (!body) return;
    const prefix = settings.get('prefix'); const prefixes = settings.get('prefixes') || [prefix || '.'];
    if (prefixes.some(p => p && body.startsWith(p))) return;
    if (m.key.fromMe) return;
    if (isGroup) {
      const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
      const botJid = conn.user?.id; const botLid = conn.user?.lid;
      if (!mentioned.length || (botJid && !mentioned.includes(botJid) && !mentioned.includes(botLid))) return;
    }
    if (m._chatbotReplied) return; m._chatbotReplied = true;
    await conn.sendPresenceUpdate('composing', from).catch(() => {});
    const ans = await chatbotReply(body, from);
    if (ans.song) {
      await conn.sendMessage(from, { text: box('🎵 CHATBOT SONG', [ans.text]) }, { quoted: m });
      const s = await getSongDirect(ans.song);
      if (s?.audio) await conn.sendMessage(from, { audio: s.audio, mimetype: 'audio/mpeg', fileName: `${s.title}.mp3` }, { quoted: m });
      else if (s?.link) await conn.sendMessage(from, { text: box('🎵 SONG LINK', [`🎵 Song is: *${s.title}* - POUNDZ-MD found it directly on YouTube`, `📥 Download link is: ${s.link} - Open link to listen or download directly`]) }, { quoted: m });
      else await conn.sendMessage(from, { text: box('😭 SONG NOT FOUND', [`😭 Sorry bro, could not find "${ans.song}" right now - Please try again with different spelling or use .play ${ans.song} to download directly`]) }, { quoted: m });
      return;
    }
    await conn.sendMessage(from, { text: box('🤖 POUNDZ AI', [ans.text]) }, { quoted: m });
  } catch (e) { console.log('[POUNDZ-MD] chatbot hook failed:', e.message); }
}

console.log('[POUNDZ-MD] ✅ chatbot.js loaded - 1 command - chatbot + hook - DIRECT ONLY - NO API - local brain + yt direct song');

module.exports = { chatbotReply, chatbotHook };
