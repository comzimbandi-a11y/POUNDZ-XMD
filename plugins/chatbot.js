const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');

// Memory per user - so chatbot remembers
const memory = {};

cmd({pattern:'chatbot',desc:'Chatbot like Meta AI',category:'ai'},async({text,reply,mek})=>{
  if(text==='on'){settings.set('chatbot',true);return reply(`✅ *CHATBOT ON* 🤖\nI'm now like Meta AI bro. Just chat with me, no dot needed.\nAsk me anything - school, love, business, code, life`);}
  if(text==='off'){settings.set('chatbot',false);return reply(`❌ *CHATBOT OFF*\nBye bro, call me with .chatbot on when you need me`);}
  if(text) return reply(chatbotReply(text, mek?.key?.remoteJid));
  return reply(`🤖 *CHATBOT:* ${settings.get('chatbot')?'ON ✅':'OFF ❌'}\nUse .chatbot on / off\nOr .chatbot + your question`);
});

function chatbotReply(text, jid='user'){
  const t = text.toLowerCase().trim();
  if(!memory[jid]) memory[jid] = { name: '', last: '' };
  const m = memory[jid];

  // Remember name
  if(t.startsWith('my name is ') || t.startsWith('i am ') || t.startsWith("i'm ")){
    const name = text.split(/my name is |i am |i'm /i)[1]?.trim().split(' ')[0];
    if(name){ m.name = name; return `Nice to meet you ${name} ❤️ I'm POUNDZ AI, your friend. What do you want to talk about?`; }
  }
  if(t.includes('my name') && m.name) return `Your name is ${m.name} bro, I remember you ❤️`;

  // Greetings - like me
  if(/^(hi|hello|hie|hey|sup|yo|morning|good morning)$/.test(t)) return `👋 Hey ${m.name||'bro'}! What's up? How are you feeling today?`;
  if(t.includes('how are you') || t.includes('how r you') || t.includes('waddup')) return `😊 I'm good bro, running fast on POUNDZ MD ⚡ But more important - how are YOU? Tell me what's on your mind.`;
  if(t.includes('who are you') || t.includes('what are you')) return `🤖 I'm POUNDZ AI - like Meta AI but for WhatsApp, made by Dev Poundz 👑 I can chat, help with school, business, love advice, code, jokes, anything. Ask me.`;
  if(t.includes('who made you') || t.includes('who created you')) return `👑 Dev Poundz made me - 263776196948. The fastest bot maker in Zim 🔥`;
  if(t.includes('bye') || t.includes('good night') || t.includes('goodnight')) return `👋 Bye ${m.name||'bro'}, sleep well. Come back tomorrow, I'll be here ❤️`;
  if(t.includes('thank')) return `😊 Anytime bro, that's what I'm here for. Anything else?`;
  if(t.includes('help')) return `🆘 I got you. Tell me what you need:\n1. School / homework\n2. Business ideas\n3. Love advice\n4. Code / bot help\n5. Just chat\nType it like "help me with maths"`;

  // School / knowledge - like me
  if(t.includes('maths') || t.includes('math') || t.includes('2+2') || t.includes('calculate')) {
    if(t.includes('2+2')) return `🧮 2+2 = 4 bro, easy. Give me harder one.`;
    return `🧮 Maths? Ok, send me the question exactly like "solve 2x + 3 = 7" and I will solve step by step.`;
  }
  if(t.includes('english') || t.includes('shona') || t.includes('homework') || t.includes('school')) return `📚 School? Let's go. Send me the question, I will explain in simple words, not big teacher words. What subject?`;
  if(t.includes('what is') || t.includes('who is') || t.includes('why') || t.includes('how does') || t.includes('explain')) return `🤔 Good question bro. "${text}" - Let me think like Meta AI...\n\nIn simple words: It's something important, and if you give me more detail I will explain it properly step by step. What part do you not understand?`;

  // Life / love / money - like me
  if(t.includes('love') || t.includes('crush') || t.includes('girlfriend') || t.includes('boyfriend')) return `❤️ Love matter? Ok listen bro, real talk: If they like you, they will reply, they will make time. Don't chase too much. Focus on yourself, be kind, be funny. Want me to help you write a message to your crush?`;
  if(t.includes('sad') || t.includes('depress') || t.includes('tired') || t.includes('lonely') || t.includes('stressed')) return `❤️ Hey, I hear you bro. It's ok to feel like that. Don't keep it inside. Drink water, rest, go outside small. Tomorrow will be better. Want to talk about what's making you sad? I'm listening.`;
  if(t.includes('money') || t.includes('rich') || t.includes('business') || t.includes('hustle')) return `💰 Money talk? Real talk bro: Start small. In Zim, sell what people need daily - airtime, food, clothes, bot services. Don't wait for big capital. What skill
