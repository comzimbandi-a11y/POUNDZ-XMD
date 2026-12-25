// plugins/chatbot.js - FIXED - SAME API (getAiReply from main.js) - NO QUESTION LOOP - Meta AI style
const { cmd, onMessage } = require('../lib/registry');
const settings = require('../lib/settings');
const axios = require('axios');
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
const chatbotMemory = {};
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
// ✅ SONG uses SAME .apk API - DavidCyril name.ng - ONLY when user asks for song, never auto
const API = 'https://apis.davidcyril.name.ng';

cmd({ pattern: 'chatbot', desc: 'Chatbot like AI', category: 'ai' }, async ({ text, reply, mek }) => {
  const t = (text || '').toLowerCase().trim();
  if (t === 'on') { settings.set('chatbot', 'on'); return reply(`✅ *CHATBOT ON* 🤖\nI'm now like Meta AI. Just chat, no dot needed.${FOOT}`); }
  if (t === 'off') { settings.set('chatbot', 'off'); return reply(`❌ *CHATBOT OFF*${FOOT}`); }
  if (t) { const r = await chatbotReply(text, mek?.key?.remoteJid); return reply(r.text + FOOT); }
  return reply(`🤖 *CHATBOT:* ${isOn(settings.get('chatbot')) ? 'ON ✅' : 'OFF ❌'}\nUse .chatbot on / off${FOOT}`);
});

// ✅ SONG ONLY IF ASKED - direct, no "what song are you listening to?"
async function getSong(name) {
  try {
    const s = await axios.get(`${API}/search/youtube?query=${encodeURIComponent(name)}`, { timeout: 20000 }).then(r => r.data).catch(() => null);
    const v = s?.result?.[0] || s?.data?.[0];
    if (!v?.url) return null;
    const d = await axios.get(`${API}/download/ytmp3?url=${encodeURIComponent(v.url)}`, { timeout: 60000 }).then(r => r.data).catch(() => null);
    const dl = d?.result?.download_url || d?.result?.download || d?.result?.url || d?.download_url || null;
    if (!dl) return null;
    const buf = await axios.get(dl, { responseType: 'arraybuffer', timeout: 60000 }).then(r => Buffer.from(r.data)).catch(() => null);
    if (!buf || buf.length < 1000) return { link: dl, title: v.title };
    return { audio: buf, title: v.title, link: dl };
  } catch { return null; }
}

async function chatbotReply(text, jid = 'user') {
  const t = String(text || '').toLowerCase().trim();
  if (!chatbotMemory[jid]) chatbotMemory[jid] = { name: '', lastAsked: '' };
  const m = chatbotMemory[jid];

  // ✅ SONG: ONLY if user asks - "give me song faded" / "play faded" / "send me song"
  const songM = t.match(/(?:give me|send me|play|i want).*(?:song|music)\s+(.+)/) || t.match(/^(?:song|play)\s+(.+)/);
  if (songM && songM[1] && songM[1].length > 1) {
    const songName = songM[1].replace(/please/g, '').trim();
    return { text: `🎵 Getting "${songName}" for you...`, song: songName };
  }

  if (t.startsWith('my name is ') || t.startsWith('i am ') || t.startsWith("i'm ")) {
    const name = text.split(/my name is |i am |i'm /i)[1]?.trim().split(' ')[0];
    if (name) { m.name = name; return { text: `Nice to meet you ${name} ❤️ I'm POUNDZ AI.` }; }
  }
  if (t.includes('my name') && m.name) return { text: `Your name is ${m.name}, I remember you ❤️` };
  if (/^(hi|hello|hie|hey|sup|yo|mhoro|makadii)$/.test(t)) return { text: `👋 Hey ${m.name || 'bro'}! I'm good, how can I help you today?` };
  if (t.includes('how are you')) return { text: `😊 I'm good, running fast on POUNDZ MD ⚡ Hope you're good too.` };
  if (t.includes('who are you')) return { text: `🤖 I'm POUNDZ AI - like Meta AI but for WhatsApp, made by Dev Poundz 👑 Ask me anything.` };
  if (t.includes('who made you') || t.includes('who created you')) return { text: `👑 Dev Poundz made me - 263776196948. Fastest bot maker in Zim 🔥` };
  if (t.includes('bye') || t.includes('good night')) return { text: `👋 Bye ${m.name || 'bro'}, take care. I'll be here when you come back ❤️` };
  if (t.includes('thank')) return { text: `😊 Anytime bro.` };
  if (t.includes('help')) return { text: `🆘 I got you. I can help with school, business, love advice, code, jokes, or just chat. Tell me what you need.` };
  if (t.includes('shona') || t.includes('mhoro') || t.includes('makadii')) return { text: `🇿🇼 Mhoro ${m.name || 'bro'}! Ndiri bho, iwe? Taura Shona, I understand 😊` };
  if (t.includes('joke') || t.includes('funny')) { const j = [`😂 Why did chicken cross road? To see POUNDZ MD 😂`, `😂 What do you call a fake noodle? An impasta! 😂`, `😂 Why did phone go to school? To get smarter, like you 😂`]; return { text: j[Math.floor(Math.random() * j.length)] }; }
  if (t.includes('time')) return { text: `🕑 Harare time now: ${new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Harare', hour: '2-digit', minute: '2-digit' })}` };
  if (t.includes('date') || t.includes('today')) return { text: `📅 Today: ${new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Harare', day: '2-digit', month: 'long', year: 'numeric' })}` };
  if (t.includes('owner') || t.includes('poundz')) return { text: `👑 My Boss is Dev Poundz - 263776196948. Type .owner to get his contact.` };
  if (t.includes('menu') || t.includes('command')) return { text: `📜 Type .menu to see all commands.` };

  // ✅ MATH - direct answer, no "give me harder"
  const mathM = t.match(/(\d+)\s*([+\-*/x])\s*(\d+)/);
  if (mathM) { const a = Number(mathM[1]), b = Number(mathM[3]); const op = mathM[2]; const ans = op === '+' ? a + b : op === '-' ? a - b : op === '*' || op === 'x' ? a * b : b !== 0 ? (a / b).toFixed(2) : 'infinity'; return { text: `🧮 ${a} ${op} ${b} = ${ans} ✅` }; }

  // ✅ EVERYTHING ELSE - SAME API AS BEFORE, direct answer, NEVER ask "tell me more"
  try { const { getAiReply } = require('./main'); const ai = await getAiReply(text); if (ai) return { text: `🤖 ${ai}` }; } catch {}
  // ✅ Last fallback - ONE direct answer, NOT a question, NOT repeated
  return { text: `🤖 Got it. "${text}" - that's interesting, and I hear you. If you want, I can explain it, give you ideas, or just chat about it.` };
}

onMessage(async (ctx) => {
  if (!isOn(settings.get('chatbot'))) return;
  const { conn, mek, body, isGroup, from } = ctx;
  if (!body || body.startsWith('.') || body.startsWith('!')) return;
  if (mek.key.fromMe) return;
  if (isGroup) {
    const mentioned = mek.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
    const botJid = conn.user?.id; const botLid = conn.user?.lid;
    if (!mentioned.length || (botJid && !mentioned.includes(botJid) && !mentioned.includes(botLid))) return;
  }
  if (mek._chatbotReplied) return;
  mek._chatbotReplied = true;
  try {
    await conn.sendPresenceUpdate('composing', from).catch(() => {});
    const ans = await chatbotReply(body, from);
    // ✅ SONG: send audio ONLY if user asked for song
    if (ans.song) {
      await conn.sendMessage(from, { text: ans.text + FOOT }, { quoted: mek });
      const s = await getSong(ans.song);
      if (s?.audio) await conn.sendMessage(from, { audio: s.audio, mimetype: 'audio/mpeg', fileName: `${s.title}.mp3` }, { quoted: mek });
      else if (s?.link) await conn.sendMessage(from, { text: `🎵 *${s.title}*\n📥 Download: ${s.link}${FOOT}` }, { quoted: mek });
      else await conn.sendMessage(from, { text: `😭 Sorry, couldn't find "${ans.song}" right now. Try .play ${ans.song}${FOOT}` }, { quoted: mek });
      return;
    }
    await conn.sendMessage(from, { text: ans.text + FOOT }, { quoted: mek });
  } catch (e) { console.log('[POUNDZ] chatbot hook failed:', e.message); }
});

module.exports = { chatbotReply };
console.log('[POUNDZ] plugins/chatbot.js loaded - SAME API - NO question loop - Meta AI style - song only if asked');
