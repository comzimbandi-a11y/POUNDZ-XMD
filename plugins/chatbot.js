const axios = require('axios');
const { cmd } = require('../lib/registry');

const OWNER_NUMBER = '263776196948';
const OWNER_NAME = 'POUNDZ';
let chatbotOn = true;

cmd({pattern:'chatbot',desc:'Chatbot on/off',category:'owner'},async({text,reply})=>{
  if(text==='on'){ chatbotOn=true; return reply('✅ Chatbot ON - I will answer like Meta AI'); }
  if(text==='off'){ chatbotOn=false; return reply('❌ Chatbot OFF'); }
  reply(`Chatbot is ${chatbotOn?'ON':'OFF'}\nUse .chatbot on / .chatbot off`);
});

// This is the brain - call it from index.js
async function chatbotReply(conn, mek, text){
  if(!chatbotOn) return false;
  if(!text) return false;
  if(text.startsWith('.')) return false; // don't reply to commands
  const t = text.toLowerCase().trim();
  const jid = mek.key.remoteJid;

  // 1. OWNER - always first
  if(t.includes('who is your owner') || t.includes('who is your creator') || t.includes('who made you') || t.includes('who is poundz') || t.includes('owner')){
    // Send contact card + text
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${OWNER_NAME}\nTEL;TYPE=CELL:+${OWNER_NUMBER}\nEND:VCARD`;
    await conn.sendMessage(jid,{contacts:{displayName:OWNER_NAME,contacts:[{vcard}]}},{quoted:mek});
    await conn.sendMessage(jid,{text:`👑 *MY OWNER IS ${OWNER_NAME}*\n\n📞 *Number:* +${OWNER_NUMBER}\n📞 *Contact:* ${OWNER_NUMBER}\n\nHe created me. POUNDZ-MD 🦋\nTap the contact above to chat him.`},{quoted:mek});
    return true;
  }

  // 2. META AI LIKE - general questions
  try{
    // Try real AI
    const {data} = await axios.get(`https://api.vreden.my.id/api/gpt?query=${encodeURIComponent(text)}`,{timeout:15000});
    const ans = data?.result?.answer || data?.result?.response || data?.result;
    if(ans && typeof ans === 'string' && ans.length > 5){
      await conn.sendMessage(jid,{text:`🦋 *POUNDZ AI*\n\n${ans}`},{quoted:mek});
      return true;
    }
  }catch{}

  // 3. Fallback - smart local replies like Meta AI
  let replyText = '';
  if(t.includes('hi') || t==='hello' || t.includes('hello')) replyText = `Hello 👋 I'm POUNDZ AI 🦋\nHow can I help you today?\n\nTry:\n• .menu for commands\n• .joke for laugh\n• Ask me anything`;
  else if(t.includes('how are you')) replyText = `I'm doing great, thanks for asking! 💪\nRunning fast on POUNDZ-MD.\nHow are you doing?`;
  else if(t.includes('what is your name') || t.includes('your name')) replyText = `My name is POUNDZ-MD 🦋\nMade by POUNDZ (+${OWNER_NUMBER})\nI can download, chat, joke, and more. Type .menu`;
  else if(t.includes('thank')) replyText = `You're welcome bro 🙏❤️\nAnything else?`;
  else if(t.includes('bye')) replyText = `Bye bro 👋 See you soon. POUNDZ-MD is always here.`;
  else if(t.includes('love you')) replyText = `Aww ❤️ I love my users too. But my heart belongs to POUNDZ 😂`;
  else if(t.includes('who are you')) replyText = `I am POUNDZ-MD, an AI bot like Meta AI 🦋\nI can answer questions, download songs/videos, and make you laugh.\nMy owner is POUNDZ - +${OWNER_NUMBER}`;
  else replyText = `🦋 *POUNDZ AI*\n\nI hear you: "${text}"\n\nThat's interesting! Tell me more, or type .menu to see what I can do.\nI can help with downloads, jokes, questions, and more.`;

  await conn.sendMessage(jid,{text:replyText},{quoted:mek});
  return true;
}

module.exports = { chatbotReply, chatbotOn };
console.log('[POUNDZ] chatbot.js loaded - AI LIKE');
