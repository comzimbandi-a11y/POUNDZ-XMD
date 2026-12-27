// plugins/chatbot.js - KHAN APIs PRIMARY - NO duplicate .chatbot cmd
const { onMessage } = require('../lib/registry');
const settings = require('../lib/settings');
const axios = require('axios');
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
const chatbotMemory = {};
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
// ✅ KHAN PRIMARY
const KEITH = 'https://apis-keith.vercel.app';
const DAVID = 'https://apis.davidcyril.tech';
const DAVID2 = 'https://apis.davidcyril.name.ng';

// ✅ FIX - KHAN AI FIRST: Keith GPT, David backup
async function getAiReply(text) {
  // 1. KHAN - Keith AI
  try {
    const { data } = await axios.get(`${KEITH}/ai/gpt?q=${encodeURIComponent(text)}`, { timeout: 20000 });
    const r = data?.result || data?.response || data?.reply || data?.answer || data?.data;
    if (r && typeof r === 'string' && r.length > 2) return r;
    if (r?.response) return r.response;
  } catch { console.log('[POUNDZ] Keith AI down, trying David...'); }
  // 2. BACKUP - DavidCyril
  try {
    const { data } = await axios.get(`${DAVID}/ai/gpt?text=${encodeURIComponent(text)}`, { timeout: 20000 });
    return data?.result || data?.response || data?.reply || data?.answer || null;
  } catch { return null; }
}

// ✅ SONG - KHAN FIRST: Keith dlmp3
async function getSong(name) {
  try {
    // Search - use David search (KHAN has no search, only download) OR yt-search if you have it
    let vUrl = null, vTitle = name;
    try {
      const s = await axios.get(`${DAVID}/search/youtube?query=${encodeURIComponent(name)}`, { timeout: 20000 }).then(r => r.data).catch(() => null);
      const v = s?.result?.[0] || s?.data?.[0];
      if (v?.url) { vUrl = v.url; vTitle = v.title || name; }
    } catch {}
    if (!vUrl) return null;
    // ✅ KHAN FIRST - Keith dlmp3
    let dl = null;
    try {
      const d = await axios.get(`${KEITH}/download/dlmp3?url=${encodeURIComponent(vUrl)}`, { timeout: 60000 }).then(r => r.data).catch(() => null);
      dl = d?.result?.data?.downloadUrl || d?.result?.downloadUrl || d?.result?.download || null;
    } catch {}
    // BACKUP - David
    if (!dl) {
      const d = await axios.get(`${DAVID}/download/ytmp3?url=${encodeURIComponent(vUrl)}`, { timeout: 60000 }).then(r => r.data).catch(() => null);
      dl = d?.result?.download_url || d?.result?.download || d?.result?.url || d?.download_url || null;
    }
    if (!dl) return null;
    const buf = await axios.get(dl, { responseType: 'arraybuffer', timeout: 60000 }).then(r => Buffer.from(r.data)).catch(() => null);
    if (!buf || buf.length < 1000) return { link: dl, title: vTitle };
    return { audio: buf, title: vTitle, link: dl };
  } catch { return null; }
}

async function chatbotReply(text, jid = 'user') {
  const t = String(text || '').toLowerCase().trim();
  if (!chatbotMemory[jid]) {
    if (Object.keys(chatbotMemory).length > 200) delete chatbotMemory[Object.keys(chatbotMemory)[0]];
    chatbotMemory[jid] = { name: '', lastAsked: '' };
  }
  const m = chatbotMemory[jid];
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
  const mathM = t.match(/(\d+)\s*([+\-*/x])\s*(\d+)/);
  if (mathM) { const a = Number(mathM[1]), b = Number(mathM[3]); const op = mathM[2]; const ans = op === '+' ? a + b : op === '-' ? a - b : op === '*' || op === 'x' ? a * b : b !== 0 ? (a / b).toFixed(2) : 'infinity'; return { text: `🧮 ${a} ${op} ${b} = ${ans} ✅` }; }
  try { const ai = await getAiReply(text); if (ai) return { text: `🤖 ${ai}` }; } catch {}
  return { text: `🤖 Got it. "${text}" - that's interesting, and I hear you. If you want, I can explain it, give you ideas, or just chat about it.` };
}

onMessage(async (ctx) => {
  if (!isOn(settings.get('chatbot'))) return;
  const { conn, mek, body, isGroup, from } = ctx;
  if (!body) return;
  const prefix = settings.get('prefix');
  const prefixes = settings.get('prefixes') || [prefix || '.'];
  if (prefixes.some(p => p && body.startsWith(p))) return;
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
console.log('[POUNDZ] plugins/chatbot.js loaded - KHAN APIs PRIMARY - Keith AI + Keith MP3');
