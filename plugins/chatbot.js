// ===== CHATBOT LIKE AI - FIXED =====
const chatbotMemory = {};
cmd({pattern:'chatbot',desc:'Chatbot like AI',category:'ai'},async({text,reply,mek})=>{
  if(text==='on'){ settings.set('chatbot',true); return reply(`✅ *CHATBOT ON* 🤖\nI'm now like Meta AI bro. Just chat, no dot needed.\nAsk me anything - school, love, business, code, life`); }
  if(text==='off'){ settings.set('chatbot',false); return reply(`❌ *CHATBOT OFF*`); }
  if(text) return reply(chatbotReply(text, mek?.key?.remoteJid));
  return reply(`🤖 *CHATBOT:* ${settings.get('chatbot')?'ON ✅':'OFF ❌'}\nUse .chatbot on / off`);
});
function chatbotReply(text, jid='user'){
  const t = text.toLowerCase().trim();
  if(!chatbotMemory[jid]) chatbotMemory[jid] = { name:'', last:'' };
  const m = chatbotMemory[jid];
  if(t.startsWith('my name is ')||t.startsWith('i am ')||t.startsWith("i'm ")){
    const name = text.split(/my name is |i am |i'm /i)[1]?.trim().split(' ')[0];
    if(name){ m.name=name; return `Nice to meet you ${name} ❤️ I'm POUNDZ AI, your friend. What do you want to talk about?`; }
  }
  if(t.includes('my name') && m.name) return `Your name is ${m.name} bro, I remember you ❤️`;
  if(/^(hi|hello|hie|hey|sup|yo)$/.test(t)) return `👋 Hey ${m.name||'bro'}! What's up? How are you feeling today?`;
  if(t.includes('how are you')) return `😊 I'm good bro, running fast on POUNDZ MD ⚡ But more important - how are YOU? Tell me what's on your mind.`;
  if(t.includes('who are you')) return `🤖 I'm POUNDZ AI - like Meta AI but for WhatsApp, made by Dev Poundz 👑 I can chat, help with school, business, love advice, code, jokes, anything. Ask me.`;
  if(t.includes('who made you')) return `👑 Dev Poundz made me - 263776196948. Fastest bot maker in Zim 🔥`;
  if(t.includes('bye')||t.includes('good night')) return `👋 Bye ${m.name||'bro'}, sleep well. Come back tomorrow, I'll be here ❤️`;
  if(t.includes('thank')) return `😊 Anytime bro, that's what I'm here for. Anything else?`;
  if(t.includes('help')) return `🆘 I got you. Tell me what you need:\n1. School / homework\n2. Business ideas\n3. Love advice\n4. Code / bot help\n5. Just chat`;
  if(t.includes('2+2')) return `🧮 2+2 = 4 bro, easy. Give me harder one.`;
  if(t.includes('maths')||t.includes('math')||t.includes('homework')||t.includes('school')) return `📚 School? Let's go. Send me the question exactly, I will explain in simple words, not big teacher words. What subject?`;
  if(t.includes('what is')||t.includes('who is')||t.includes('why')||t.includes('explain')) return `🤔 Good question bro. "${text}" - In simple words: It's important, and if you give me more detail I will explain it step by step. What part do you not understand?`;
  if(t.includes('love')||t.includes('crush')||t.includes('girlfriend')||t.includes('boyfriend')) return `❤️ Love matter? Real talk bro: If they like you, they will reply, they will make time. Don't chase too much. Focus on yourself, be kind, be funny. Want me to help you write a message to your crush?`;
  if(t.includes('sad')||t.includes('depress')||t.includes('tired')||t.includes('lonely')||t.includes('stressed')) return `❤️ Hey, I hear you bro. It's ok to feel like that. Don't keep it inside. Drink water, rest, go outside small. Tomorrow will be better. Want to talk about what's making you sad? I'm listening.`;
  if(t.includes('money')||t.includes('rich')||t.includes('business')||t.includes('hustle')) return `💰 Money talk? Real talk: Start small. In Zim, sell what people need daily - airtime, food, clothes, bot services. Don't wait for big capital. What skill do you have? I can give you a business idea.`;
  if(t.includes('bot')||t.includes('code')) return `💻 Bot? You want to make your own bot like POUNDZ? Type .menu to see commands, or ask "how to make bot" and I will guide you step by step.`;
  if(t.includes('joke')||t.includes('funny')){ const j=[`😂 Why did chicken cross road? To see POUNDZ MD 😂`,`😂 What do you call a fake noodle? An impasta! 😂`,`😂 Why did phone go to school? To get smarter, like you bro 😂`]; return j[Math.floor(Math.random()*j.length)]; }
  if(t.includes('zimbabwe')||t.includes('zim')||t.includes('harare')) return `🇿🇼 Zim to the world! Harare, Bulawayo, Mutare - we everywhere 🔥 Where are you from in Zim?`;
  if(t.includes('football')||t.includes('soccer')) return `⚽ Football! Who is your team bro? Mine is POUNDZ FC - we never lose 😂`;
  if(t.includes('music')||t.includes('song')) return `🎵 Music? Jah Prayzah, Winky D, Holy Ten - Zim got talent 🔥 What song are you listening to now?`;
  const f=[`🤔 Hmm interesting bro... "${text}" - Tell me more? What do you mean exactly?`,`👀 Ohh, I see. So you mean "${text}"? Explain a bit more, I want to understand you properly.`,`🤖 That's a good point. What do you think about it yourself first?`,`😊 I hear you. Is it about school, love, money, or just chatting?`];
  m.last=text; return f[Math.floor(Math.random()*f.length)];
}
async function handleChatbot(conn, mek){
  try{
    if(!settings.get('chatbot')) return false;
    const text = mek.message?.conversation || mek.message?.extendedTextMessage?.text || '';
    if(!text) return false;
    if(text.startsWith('.')||text.startsWith('!')) return false;
    if(mek.key.fromMe) return false;
    if(mek.key.remoteJid.endsWith('@g.us')){
      const ctx = mek.message?.extendedTextMessage?.contextInfo;
      const mentioned = ctx?.mentionedJid || [];
      if(!mentioned.includes(conn.user?.id)) return false;
    }
    // Show typing like AI
    await conn.sendPresenceUpdate('composing', mek.key.remoteJid).catch(()=>{});
    await new Promise(r=>setTimeout(r, 800));
    await conn.sendMessage(mek.key.remoteJid, { text: chatbotReply(text, mek.key.remoteJid) }, { quoted: mek });
    return true;
  }catch{ return false; }
}
