// plugins/settings/settings.js - POUNDZ-MD - FIXED - ALL LINES SAME
const axios = require('axios');
const { cmd, onMessage } = require('../../lib/registry');
const settings = require('../../lib/settings');
const { num } = require('../../lib/utils');

const FOOT = `\n\n| 🦋 POUNDZ-MD TECH SUPPORT 🦋\n| 📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t`;
// ALL LINES LIKE THE ONE BEFORE MODE - | ✦
const box = (t, lines) => `┌───〔 ${t} 〕───...◦\n${lines.map(l => `| ✦ ${String(l).replace(/^([|┃›✦•\-]\s*)/,'').trim()}`).join('\n')}\n└───...◦${FOOT}`;

onMessage(async ({ conn, m, reply, body, sender, from, isOwner }) => {
  try {
    if (!conn || !m) return;
    if (settings.get('botOff', false) === true && !isOwner && !(body || '').startsWith('.bot')) return;
    const banned = settings.get('banned') || [];
    if (banned.includes(sender) && !isOwner) return;
    if (settings.get('autoread', false) === true) { try { await conn.readMessages([m.key]); } catch {} }
    if (settings.get('autoreact', false) === true && !m.key.fromMe) {
      const e = ['❤️','🔥','😂','👍','🦋','✨','💯'][Math.floor(Math.random()*7)];
      try { await conn.sendMessage(from, { react: { text: e, key: m.key } }); } catch {}
    }
    if (settings.get('autotyping', false) === true) { try { await conn.sendPresenceUpdate('composing', from); } catch {} }
    else if (settings.get('autorecord', false) === true) { try { await conn.sendPresenceUpdate('recording', from); } catch {} }
    if (settings.get('alwaysOnline', false) === true) { try { await conn.sendPresenceUpdate('available', from); } catch {} }
    if (settings.get('autostatus', false) === true && from === 'status@broadcast') {
      try { await conn.readMessages([m.key]); } catch {}
      if (settings.get('autolikestatus', false) === true) { try { await conn.sendMessage(from, { react: { text: settings.get('autolikestatusemoji') || '❤️', key: m.key } }); } catch {} }
    }
    if (settings.get('chatbot', false) === true && !isOwner && !m.key.fromMe && body && !body.startsWith('.') && body.length > 2) {
      try {
        const d = await axios.get(`https://apis-keith.vercel.app/ai/gpt?q=${encodeURIComponent(body)}`, { timeout: 10000 }).then(r => r.data).catch(() => null);
        const ans = d?.result || d?.response || null;
        if (ans) await reply(`🤖 ${ans}`);
      } catch {}
    }
  } catch {}
});

async function handleCall(conn, calls) {
  try {
    for (const call of calls) {
      if (call.status !== 'offer') continue;
      if (settings.get('anticall', false) === true) {
        try { await conn.rejectCall(call.id, call.from); } catch {}
        await conn.sendMessage(call.from, { text: box('🚫 ANTICALL', ['Calls are blocked by POUNDZ-MD', 'Please send a message instead of calling']) }).catch(() => {});
        if (settings.get('autoblock', false) === true) { try { await conn.updateBlockStatus(call.from, 'block'); } catch {} }
      }
    }
  } catch {}
}

// ===== SETTINGS - OWNER ONLY =====
cmd({pattern:'set', alias:['setting'], desc:'Change setting', category:'settings', owner:true}, async({reply,args})=>{ if(!args[0]) return reply(box('⚙️ SET', ['Usage: .set <key> <value>'])); settings.set(args[0].toLowerCase(), args.slice(1).join(' ') || 'on'); await reply(box('✅ SET', [`✅ ${args[0]} = ${args.slice(1).join(' ') || 'on'}`])); });
cmd({pattern:'mode', desc:'public/private mode', category:'settings', owner:true}, async({reply,args})=>{ if(!args[0]) return reply(box('⚙️ MODE', [`Current: ${settings.get('mode','public')}`, 'Usage: .mode public / private'])); const m=args[0].toLowerCase().trim(); if(!['public','private'].includes(m)) return reply(box('❌ MODE', ['Use public or private'])); settings.set('mode',m); await reply(box('✅ MODE', [`✅ Mode is now ${m}`])); });
cmd({pattern:'prefix', desc:'Change prefix', category:'settings', owner:true}, async({reply,args})=>{ if(!args[0]) return reply(box('⌨️ PREFIX', [`Current: ${settings.get('prefix','.')}`, 'Usage: .prefix !'])); settings.set('prefix',args[0].trim()); await reply(box('✅ PREFIX', [`✅ Prefix is now ${args[0].trim()}`])); });
cmd({pattern:'autoread', desc:'Autoread', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autoread',v); await reply(box('✅ AUTOREAD', [`✅ Autoread ${v?'ON':'OFF'}`])); });
cmd({pattern:'autobio', desc:'Autobio', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autobio',v); await reply(box('✅ AUTOBIO', [`✅ Autobio ${v?'ON':'OFF'}`])); });
cmd({pattern:'anticall', desc:'Anticall rejects calls', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('anticall',v); await reply(box('✅ ANTICALL', [`✅ Anticall ${v?'ON':'OFF'}`])); });
cmd({pattern:'setowner', desc:'Set owner', category:'settings', owner:true}, async({reply,args})=>{ if(!args[0]) return reply(box('👑 SETOWNER', ['Usage: .setowner 263776196948'])); const n=num(args[0]); settings.set('ownerNumber',n); await reply(box('✅ OWNER', [`✅ Owner is now +${n}`])); });
cmd({pattern:'setownername', desc:'Set owner name', category:'settings', owner:true}, async({reply,args})=>{ if(!args.length) return reply(box('👑 OWNERNAME', ['Example: .setownername Dev Poundz'])); settings.set('ownerName',args.join(' ')); await reply(box('✅ OWNERNAME', [`✅ Owner name is now ${args.join(' ')}`])); });
cmd({pattern:'autoreact', desc:'Autoreact', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autoreact',v); await reply(box('✅ AUTOREACT', [`✅ Autoreact ${v?'ON':'OFF'}`])); });
cmd({pattern:'autotyping', desc:'Autotyping', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autotyping',v); settings.set('autorecord',false); await reply(box('✅ AUTOTYPING', [`✅ Autotyping ${v?'ON':'OFF'}`])); });
cmd({pattern:'autorecord', desc:'Autorecord', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autorecord',v); settings.set('autotyping',false); await reply(box('✅ AUTORECORD', [`✅ Autorecord ${v?'ON':'OFF'}`])); });
cmd({pattern:'autostatus', desc:'Autostatus', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autostatus',v); await reply(box('✅ AUTOSTATUS', [`✅ Autostatus ${v?'ON':'OFF'}`])); });
cmd({pattern:'autoreadstatus', desc:'Autoread status', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autoreadstatus',v); settings.set('autostatus',v); await reply(box('✅ AUTOREAD STATUS', [`✅ Autoread status ${v?'ON':'OFF'}`])); });
cmd({pattern:'autolikestatus', desc:'Autolike status', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autolikestatus',v); await reply(box('✅ AUTOLIKE STATUS', [`✅ Autolike status ${v?'ON':'OFF'}`])); });
cmd({pattern:'setlikeemoji', desc:'Set like emoji', category:'settings', owner:true}, async({reply,args})=>{ if(!args[0]) return reply(box('❤️ LIKE EMOJI', ['Example: .setlikeemoji 🔥'])); settings.set('autolikestatusemoji',args[0].trim()); await reply(box('✅ LIKE EMOJI', [`✅ Like emoji is now ${args[0].trim()}`])); });
cmd({pattern:'antivv', desc:'Antivv view once', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('antivv',v); await reply(box('✅ ANTIVV', [`✅ Antivv ${v?'ON':'OFF'}`])); });
cmd({pattern:'chatbot', desc:'Chatbot AI', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('chatbot',v); await reply(box('✅ CHATBOT', [`✅ Chatbot ${v?'ON':'OFF'}`])); });
cmd({pattern:'bot', desc:'Bot on/off', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase(); if(v==='on'){ settings.set('botOff',false); await reply(box('✅ BOT ON', ['✅ Bot is now ON'])); return; } if(v==='off'){ settings.set('botOff',true); await reply(box('✅ BOT OFF', ['✅ Bot is now OFF'])); return; } await reply(box('⚙️ BOT', [`Current: ${settings.get('botOff',false) ? 'OFF' : 'ON'}`, 'Usage: .bot on / off'])); });
cmd({pattern:'alwaysonline', desc:'Always online', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('alwaysOnline',v); await reply(box('✅ ALWAYS ONLINE', [`✅ Always online ${v?'ON':'OFF'}`])); });
cmd({pattern:'autoblock', desc:'Autoblock callers', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autoblock',v); await reply(box('✅ AUTOBLOCK', [`✅ Autoblock ${v?'ON':'OFF'}`])); });
cmd({pattern:'setbotname', desc:'Set bot name', category:'settings', owner:true}, async({reply,args})=>{ if(!args.length) return reply(box('🤖 BOTNAME', ['Example: .setbotname POUNDZ-MD'])); settings.set('botName',args.join(' ')); await reply(box('✅ BOTNAME', [`✅ Bot name is now ${args.join(' ')}`])); });
cmd({pattern:'setprefixes', desc:'Set prefixes', category:'settings', owner:true}, async({reply,args})=>{ if(!args.length) return reply(box('⌨️ PREFIXES', ['Example: .setprefixes . ! #'])); const arr=args; settings.set('prefixes',arr); settings.set('prefix',arr[0]); await reply(box('✅ PREFIXES', [`✅ Prefixes are now ${arr.join(' ')}`])); });
cmd({pattern:'getsettings', alias:['settings','showsettings'], desc:'Show all settings', category:'settings', owner:true}, async({reply})=>{ const keys=['mode','prefix','autoread','autobio','anticall','autoreact','autotyping','autorecord','autostatus','autolikestatus','antivv','chatbot','botOff','alwaysOnline','autoblock','botName','ownerName','ownerNumber','antidelete','antideletestatus','autosavestatus']; await reply(box('⚙️ ALL SETTINGS', keys.map(k=>`${k} = ${settings.get(k) ?? 'off'}`))); });
cmd({pattern:'resetsettings', desc:'Reset settings', category:'settings', owner:true}, async({reply,args})=>{ if((args[0]||'').toLowerCase()!=='yes') return reply(box('⚠️ RESET', ['Confirm with .resetsettings yes'])); ['autoread','autobio','anticall','autoreact','autotyping','autorecord','autostatus','autolikestatus','antivv','chatbot','botOff','alwaysOnline','autoblock','antidelete','antideletestatus','autosavestatus'].forEach(k=>settings.set(k,false)); settings.set('mode','public'); settings.set('prefix','.'); await reply(box('✅ RESET DONE', ['✅ All settings reset - Mode public, prefix .'])); });
cmd({pattern:'ban', desc:'Ban user', category:'settings', owner:true}, async({reply,args})=>{ const n=(args[0]||'').replace(/[^0-9]/g,''); if(!n) return reply(box('🚫 BAN', ['Example: .ban 263776196948'])); const banned=settings.get('banned')||[]; const jid=n+'@s.whatsapp.net'; if(!banned.includes(jid)){ banned.push(jid); settings.set('banned',banned); } await reply(box('✅ BANNED', [`🚫 +${n} banned`])); });
cmd({pattern:'unban', desc:'Unban user', category:'settings', owner:true}, async({reply,args})=>{ const n=(args[0]||'').replace(/[^0-9]/g,''); if(!n) return reply(box('✅ UNBAN', ['Example: .unban 263776196948'])); let banned=settings.get('banned')||[]; banned=banned.filter(x=>!String(x).includes(n)); settings.set('banned',banned); await reply(box('✅ UNBANNED', [`✅ +${n} unbanned`])); });
cmd({pattern:'banlist', desc:'List banned', category:'settings', owner:true}, async({reply})=>{ const banned=settings.get('banned')||[]; await reply(box(`🚫 BANNED (${banned.length})`, banned.length ? banned.map(b=>`${b}`) : ['No banned users'])); });
cmd({pattern:'setbio', desc:'Set bio', category:'settings', owner:true}, async({reply,args,conn})=>{ if(!args.length) return reply(box('📝 SETBIO', ['Example: .setbio 🦋 POUNDZ-MD BEST BOT'])); try{ await conn.updateProfileStatus(args.join(' ')); await reply(box('✅ BIO SET', [`✅ Bio: ${args.join(' ')}`])); }catch(e){ await reply(box('❌ BIO FAILED', [`❌ ${e.message}`])); } });

// ===== ALL ANTIDELETES HERE ONLY =====
cmd({pattern:'antidelete', alias:['antidel','ad'], desc:'Antidelete DM + Group', category:'settings'}, async({reply,args})=>{
  const v=(args[0]||'').toLowerCase();
  if(!['on','off','dm','chat','both'].includes(v)) return reply(box('🛡 ANTIDELETE', [`📊 Current: ${settings.get('antidelete') || 'off'}`, `⌨️ .antidelete on / dm / chat / both / off`, `📌 on = DM + Group, dm = only to your DM, chat = only in same chat`]));
  settings.set('antidelete', v); await reply(box('🛡 ANTIDELETE', [`✅ Mode: ${v.toUpperCase()}`, `📍 Works in: DM + PM + Groups`, `⚙️ Engine in Protection - setting saved here`])); 
});
cmd({pattern:'antideletestatus', alias:['antidelstatus','ads'], desc:'Antidelete Status', category:'settings'}, async({reply,args})=>{
  const v=(args[0]||'').toLowerCase();
  if(!['on','off'].includes(v)) return reply(box('👁️ ANTIDELETE STATUS', [`📊 Current: ${settings.get('antideletestatus') || 'off'}`, `⌨️ .antideletestatus on / off`]));
  settings.set('antideletestatus', v); await reply(box('👁️ ANTIDELETE STATUS', [`✅ ${v.toUpperCase()} - Deleted statuses sent to your DM`])); 
});
cmd({pattern:'autosavestatus', alias:['savestatus'], desc:'Auto Save Status', category:'settings'}, async({reply,args})=>{
  const v=(args[0]||'').toLowerCase();
  if(!['on','off'].includes(v)) return reply(box('💾 AUTOSAVE STATUS', [`📊 Current: ${settings.get('autosavestatus') || 'off'}`, `⌨️ .autosavestatus on / off`, `⚠️ ON = EVERY status to your DM - can spam`]));
  settings.set('autosavestatus', v); await reply(box('💾 AUTOSAVE STATUS', [`✅ ${v.toUpperCase()}`])); 
});
cmd({pattern:'chat', desc:'Chat off/on in PM', category:'settings'}, async({reply,args,isGroup,from})=>{
  const v=(args[0]||'').toLowerCase();
  if(isGroup) return reply(box('💬 CHAT', [`❌ .chat off only in DM / PM`, `📌 Use .bot off for groups`]));
  let offChats = settings.get('chatOff') || [];
  if(v==='off'){ if(!offChats.includes(from)) offChats.push(from); settings.set('chatOff', offChats); return reply(box('💬 CHAT OFF', [`❌ Bot OFF in this DM`, `📌 Antidelete paused here`, `✅ Back: .chat on`])); }
  if(v==='on'){ offChats = offChats.filter(c=>c!==from); settings.set('chatOff', offChats); return reply(box('💬 CHAT ON', [`✅ Bot ON in this DM`])); }
  return reply(box('💬 CHAT', [`📌 .chat off - Bot stops in this DM`, `📌 .chat on - Bot replies again`])); 
});

module.exports = { handleCall };
console.log('[POUNDZ] settings loaded - FIXED - Settings + ALL ANTIDELETES HERE ONLY');
