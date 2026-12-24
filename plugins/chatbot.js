// plugins/chatbot.js - PANEL FIXED - STANDALONE - STRONG + MORE
const { cmd, onMessage } = require('../lib/registry');
const settings = require('../lib/settings');
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
const chatbotMemory = {};
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;

cmd({ pattern: 'chatbot', desc: 'Chatbot like AI', category: 'ai' }, async ({ text, reply, mek }) => {
  const t = (text || '').toLowerCase().trim();
  if (t === 'on') { settings.set('chatbot', 'on'); return reply(`✅ *CHATBOT ON* 🤖\nI'm now like Meta AI. Just chat, no dot needed.\nAsk me anything - school, love, business, code, life${FOOT}`); }
  if (t === 'off') { settings.set('chatbot', 'off'); return reply(`❌ *CHATBOT OFF*${FOOT}`); }
  if (t) return reply((await chatbotReply(text, mek?.key?.remoteJid)) + FOOT);
  return reply(`🤖 *CHATBOT:* ${isOn(settings.get('chatbot')) ? 'ON ✅' : 'OFF ❌'}\nUse .chatbot on / off${FOOT}`);
});

async function chatbotReply(text, jid = 'user') {
  const t = String(text || '').toLowerCase().trim();
  if (!chatbotMemory[jid]) chatbotMemory[jid] = { name: '', last: '' };
  const m = chatbotMemory[jid];
  if (t.startsWith('my name is ') || t.startsWith('i am ') || t.startsWith("i'm ")) {
    const name = text.split(/my name is |i am |i'm /i)[1]?.trim().split(' ')[0];
    if (name) { m.name = name; return `Nice to meet you ${name} ❤️ I'm POUNDZ AI, your friend. What do you want to talk about?`; }
  }
  if (t.includes('my name') && m.name) return `Your name is ${m.name}, I remember you ❤️`;
  if (/^(hi|hello|hie|hey|sup|yo|mhoro|makadii)$/.test(t)) return `👋 Hey ${m.name || 'bro'}! What's up? How are you feeling today?`;
  if (t.includes('how are you')) return `😊 I'm good, running fast on POUNDZ MD ⚡ But more important - how are YOU? Tell me what's on your mind.`;
  if (t.includes('who are you')) return `🤖 I'm POUNDZ AI - like Meta AI but for WhatsApp, made by Dev Poundz 👑 I can chat, help with school, business, love advice, code, jokes, anything. Ask me.`;
  if (t.includes('who made you') || t.includes('who created you')) return `👑 Dev Poundz made me - 263776196948. Fastest bot maker in Zim 🔥`;
  if (t.includes('bye') || t.includes('good night')) return `👋 Bye ${m.name || 'bro'}, sleep well. Come back tomorrow, I'll be here ❤️`;
  if (t.includes('thank')) return `😊 Anytime, that's what I'm here for. Anything else?`;
  if (t.includes('help')) return `🆘 I got you. Tell me what you need:\n1. School / homework\n2. Business ideas\n3. Love advice\n4. Code / bot help\n5. Just chat`;
  // ✅ MORE: maths solver - not just 2+2
  const mathM = t.match(/(\d+)\s*([+\-*/x])\s*(\d+)/);
  if (mathM) { const a = Number(mathM[1]), b = Number(mathM[3]); const op = mathM[2]; const ans = op === '+' ? a + b : op === '-' ? a - b : op === '*' || op === 'x' ? a * b : b !== 0 ? (a / b).toFixed(2) : 'infinity'; return `🧮 ${a} ${op} ${b} = ${ans} ✅ Easy, give me harder.`; }
  if (t.includes('maths') || t.includes('math') || t.includes('homework') || t.includes('school') || t.includes('exam') || t.includes('study')) return `📚 School? Let's go. Send me the question exactly, I will explain in simple words, not big teacher words. What subject?`;
  // ✅ MORE: Shona
  if (t.includes('shona') || t.includes('mhoro') || t.includes('makadii')) return `🇿🇼 Mhoro ${m.name || 'bro'}! Ndiri bho, iwe? Taura Shona, I understand 😊 Unoda kutaura nezvei?`;
  if (t.includes('what is') || t.includes('who is') || t.includes('why') || t.includes('explain')) {
    try { const { getAiReply } = require('./main'); const ai = await getAiReply(text); if (ai) return `🤖 ${ai}`; } catch {}
    return `🤔 Good question. "${text}" - In simple words: It's important, and if you give me more detail I will explain it step by step. What part do you not understand?`;
  }
  if (t.includes('love') || t.includes('crush') || t.includes('girlfriend') || t.includes('boyfriend')) return `❤️ Love matter? Real talk: If they like you, they will reply, they will make time. Don't chase too much. Focus on yourself, be kind, be funny. Want me to help you write a message to your crush?`;
  if (t.includes('sad') || t.includes('depress') || t.includes('tired') || t.includes('lonely') || t.includes('stressed')) return `❤️ Hey, I hear you. It's ok to feel like that. Don't keep it inside. Drink water, rest, go outside small. Tomorrow will be better. Want to talk about what's making you sad? I'm listening.`;
  if (t.includes('money') || t.includes('rich') || t.includes('business') || t.includes('hustle')) return `💰 Money talk? Real talk: Start small. In Zim, sell what people need daily - airtime, food, clothes, bot services. Don't wait for big capital. What skill do you have? I can give you a business idea.`;
  if (t.includes('bot') || t.includes('code') || t.includes('how to make bot')) return `💻 Bot? You want to make your own bot like POUNDZ? Type .menu to see commands, or ask "how to make bot" and I will guide you step by step.`;
  if (t.includes('joke') || t.includes('funny')) { const j = [`😂 Why did chicken cross road? To see POUNDZ MD 😂`, `😂 What do you call a fake noodle? An impasta! 😂`, `😂 Why did phone go to school? To get smarter, like you 😂`, `😂 What did 0 say to 8? Nice belt! 😂`]; return j[Math.floor(Math.random() * j.length)]; }
  if (t.includes('zimbabwe') || t.includes('zim') || t.includes('harare') || t.includes('bulawayo')) return `🇿🇼 Zim to the world! Harare, Bulawayo, Mutare - we everywhere 🔥 Where are you from in Zim?`;
  if (t.includes('football') || t.includes('soccer')) return `⚽ Football! Who is your team? Mine is POUNDZ FC - we never lose 😂`;
  if (t.includes('music') || t.includes('song')) return `🎵 Music? Jah Prayzah, Winky D, Holy Ten - Zim got talent 🔥 What song are you listening to now? Type .play <song> and I'll send it.`;
  // ✅ MORE: time / date / owner / menu
  if (t.includes('time') || t.includes('what time')) return `🕑 Harare time now: ${new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Harare', hour: '2-digit', minute: '2-digit' })}`;
  if (t.includes('date') || t.includes('today')) return `📅 Today: ${new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Harare', day: '2-digit', month: 'long', year: 'numeric' })}`;
  if (t.includes('owner') || t.includes('poundz')) return `👑 My Boss is Dev Poundz - 263776196948. Type .owner to get his contact.`;
  if (t.includes('menu') || t.includes('command')) return `📜 Type .menu to see all commands, bro. Or .menudownload for downloads, .menufun for fun.`;
  // ✅ STRONG fallback: real AI, not "tell me more"
  try { const { getAiReply } = require('./main'); const ai = await getAiReply(text); if (ai) return `🤖 ${ai}`; } catch {}
  const f = [`🤔 Hmm interesting... "${text}" - Tell me more? What do you mean exactly?`, `👀 Ohh, I see. So you mean "${text}"? Explain a bit more, I want to understand you properly.`, `🤖 That's a good point. What do you think about it yourself first?`, `😊 I hear you. Is it about school, love, money, or just chatting?`];
  m.last = text; return f[Math.floor(Math.random() * f.length)];
}

async function handleChatbot(conn, mek) {
  try {
    if (!isOn(settings.get('chatbot'))) return false;
    const text = mek.message?.conversation || mek.message?.extendedTextMessage?.text || '';
    if (!text) return false;
    if (text.startsWith('.') || text.startsWith('!')) return false;
    if (mek.key.fromMe) return false;
    if (mek.key.remoteJid.endsWith('@g.us')) {
      const ctx = mek.message?.extendedTextMessage?.contextInfo;
      const mentioned = ctx?.mentionedJid || [];
      const botJid = conn.user?.id;
      const botLid = conn.user?.lid;
      if (botJid && mentioned.length && !mentioned.includes(botJid) && !mentioned.includes(botLid)) return false;
      if (!mentioned.length) return false;
    }
    await conn.sendPresenceUpdate('composing', mek.key.remoteJid).catch(() => {});
    await new Promise(r => setTimeout(r, 800));
    const ans = await chatbotReply(text, mek.key.remoteJid);
    await conn.sendMessage(mek.key.remoteJid, { text: ans + FOOT }, { quoted: mek });
    return true;
  } catch (e) { console.error('[POUNDZ] chatbot error:', e.message); return false; }
}

// ✅ STRONG: auto-hook - index.js does NOT need to call this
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
    await conn.sendMessage(from, { text: ans + FOOT }, { quoted: mek });
  } catch (e) { console.log('[POUNDZ] chatbot hook failed:', e.message); }
});

module.exports = { handleChatbot, chatbotReply };
console.log('[POUNDZ] plugins/chatbot.js loaded - STRONG + MORE - auto-hooks + AI fallback');
