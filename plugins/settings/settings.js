// plugins/settings/settings.js - POUNDZ-MD - FIXED - NO DUPLICATES - NO 2 - NO SHORTCUTS
const axios = require('axios');
const { cmd, onMessage, onGroup } = require('../../lib/registry');
const settings = require('../../lib/settings');
const { num } = require('../../lib/utils');

const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const isOn = (v) => v === 'on' || v === true;

// ===== REAL ENFORCER - group.js handles anti, this handles settings only =====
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

onGroup(async ({ conn, update }) => {
  try {
    if (!update || !update.id || !update.participants) return;
    const from = update.id;
    const gWelcome = settings.get(`welcome_${from}`, settings.get('welcome', false));
    const gBye = settings.get(`goodbye_${from}`, settings.get('goodbye', false));
    for (const p of update.participants) {
      if (update.action === 'add' && (gWelcome === true || gWelcome === 'on')) {
        const txt = (settings.get(`welcomeText_${from}`, settings.get('welcomeText', 'Welcome @user to the group! 🎉')) || '').replace(/@user/g, '@' + num(p));
        await conn.sendMessage(from, { text: box('👋 WELCOME', [txt]), mentions: [p] }).catch(() => {});
      }
      if ((update.action === 'remove' || update.action === 'leave') && (gBye === true || gBye === 'on')) {
        const txt = (settings.get(`goodbyeText_${from}`, settings.get('goodbyeText', 'Bye @user 👋')) || '').replace(/@user/g, '@' + num(p));
        await conn.sendMessage(from, { text: box('👋 GOODBYE', [txt]), mentions: [p] }).catch(() => {});
      }
    }
  } catch {}
});

async function handleCall(conn, calls) {
  try {
    for (const call of calls) {
      if (call.status !== 'offer') continue;
      if (settings.get('anticall', false) === true) {
        try { await conn.rejectCall(call.id, call.from); } catch {}
        await conn.sendMessage(call.from, { text: `🚫 ANTICALL\n\n❌ Calls are blocked by POUNDZ-MD, please send a message instead of calling the bot number` }).catch(() => {});
        if (settings.get('autoblock', false) === true) { try { await conn.updateBlockStatus(call.from, 'block'); } catch {} }
      }
    }
  } catch {}
}

// ===== SETTINGS COMMANDS - 29, NO DUPLICATES WITH group.js =====
// NOTE: .antilink .antibadword .antispam .antitag .antibot are ONLY in group.js - use them in groups

cmd({pattern:'set', alias:['setting'], desc:'Change setting', category:'settings', owner:true}, async({reply,args})=>{ if(!args[0]) return reply(box('⚙️ SET', ['Usage: .set <key> <value> - Example: .set antilink on - This works even without a dedicated command for that key'])); settings.set(args[0].toLowerCase(), args.slice(1).join(' ') || 'on'); await reply(box('✅ SET', [`✅ ${args[0]} = ${args.slice(1).join(' ') || 'on'} - Setting has been saved successfully in POUNDZ-MD settings` ])); });
cmd({pattern:'mode', desc:'public/private mode', category:'settings', owner:true}, async({reply,args})=>{ if(!args[0]) return reply(box('⚙️ MODE', [`Current mode is: ${settings.get('mode','public')}`, 'Usage: .mode public or .mode private - Public lets everyone use bot, private only owner'])); const m=args[0].toLowerCase().trim(); if(!['public','private'].includes(m)) return reply(box('❌ MODE', ['Please use only public or private - Example: .mode public to allow everyone to use POUNDZ-MD bot'])); settings.set('mode',m); await reply(box('✅ MODE', [`✅ Mode is now ${m} - index.js will read this setting and apply it to all chats immediately`])); });
cmd({pattern:'prefix', desc:'Change prefix', category:'settings', owner:true}, async({reply,args})=>{ if(!args[0]) return reply(box('⌨️ PREFIX', [`Current prefix is: ${settings.get('prefix','.')}`, 'Usage: .prefix ! - After this, all commands must start with the new prefix you choose'])); settings.set('prefix',args[0].trim()); await reply(box('✅ PREFIX', [`✅ Prefix is now ${args[0].trim()} - index.js will read this and all commands will use the new prefix`])); });
cmd({pattern:'welcome', desc:'Welcome on/off', category:'settings', owner:true}, async({reply,args,conn,m})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('welcome',v); if(m.key.remoteJid.endsWith('@g.us')) settings.set(`welcome_${m.key.remoteJid}`,v); await reply(box('✅ WELCOME', [`✅ Welcome is now ${v?'ON - POUNDZ-MD will welcome every new member who joins this group':'OFF - POUNDZ-MD will no longer welcome new members in this group'}`])); });
cmd({pattern:'goodbye', desc:'Goodbye on/off', category:'settings', owner:true}, async({reply,args,m})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('goodbye',v); if(m.key.remoteJid.endsWith('@g.us')) settings.set(`goodbye_${m.key.remoteJid}`,v); await reply(box('✅ GOODBYE', [`✅ Goodbye is now ${v?'ON - POUNDZ-MD will say bye to every member who leaves this group':'OFF - POUNDZ-MD will no longer say goodbye when members leave this group'}`])); });
cmd({pattern:'setwelcome', desc:'Set welcome text', category:'settings', owner:true}, async({reply,args,m})=>{ if(!args.length) return reply(box('👋 SETWELCOME', ['Example: .setwelcome Welcome @user to our group - Use @user in your text, it will be replaced with the new member'])); settings.set('welcomeText',args.join(' ')); if(m.key.remoteJid.endsWith('@g.us')) settings.set(`welcomeText_${m.key.remoteJid}`,args.join(' ')); await reply(box('✅ WELCOME SET', [`Your new welcome message is now: ${args.join(' ')} - New members will receive this exact message when they join`])); });
cmd({pattern:'setgoodbye', desc:'Set goodbye text', category:'settings', owner:true}, async({reply,args,m})=>{ if(!args.length) return reply(box('👋 SETGOODBYE', ['Example: .setgoodbye Bye @user we will miss you - Use @user, it will be replaced with the member who left'])); settings.set('goodbyeText',args.join(' ')); if(m.key.remoteJid.endsWith('@g.us')) settings.set(`goodbyeText_${m.key.remoteJid}`,args.join(' ')); await reply(box('✅ GOODBYE SET', [`Your new goodbye message is now: ${args.join(' ')} - Members who leave will receive this exact message from POUNDZ-MD`])); });
cmd({pattern:'autoread', desc:'Autoread', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autoread',v); await reply(box('✅ AUTOREAD', [`✅ Autoread is now ${v?'ON - POUNDZ-MD will mark every message as read automatically as soon as it arrives':'OFF - POUNDZ-MD will no longer mark messages as read automatically for now'}`])); });
cmd({pattern:'autobio', desc:'Autobio', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autobio',v); await reply(box('✅ AUTOBIO', [`✅ Autobio is now ${v?'ON - POUNDZ-MD bio will update every 60 seconds with uptime and time automatically':'OFF - POUNDZ-MD bio will stay as you set it manually and will not auto update'}`])); });
cmd({pattern:'anticall', desc:'Anticall rejects calls', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('anticall',v); await reply(box('✅ ANTICALL', [`✅ Anticall is now ${v?'ON - POUNDZ-MD will reject every call and send a warning to the caller':'OFF - POUNDZ-MD will allow calls to come through normally without rejecting them'}`])); });
cmd({pattern:'setowner', desc:'Set owner', category:'settings', owner:true}, async({reply,args})=>{ if(!args[0]) return reply(box('👑 SETOWNER', ['Usage: .setowner 263776196948 - This number will become the new owner of POUNDZ-MD bot completely'])); const n=num(args[0]); settings.set('ownerNumber',n); await reply(box('✅ OWNER', [`✅ Owner is now +${n} - Owner commands will now work only for this number in POUNDZ-MD bot`])); });
cmd({pattern:'setownername', desc:'Set owner name', category:'settings', owner:true}, async({reply,args})=>{ if(!args.length) return reply(box('👑 OWNERNAME', ['Example: .setownername Dev Poundz - This name will show in menu as owner name for POUNDZ-MD'])); settings.set('ownerName',args.join(' ')); await reply(box('✅ OWNERNAME', [`✅ Owner name is now ${args.join(' ')} - This name will show in .menu as owner from now on`])); });
cmd({pattern:'autoreact', desc:'Autoreact', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autoreact',v); await reply(box('✅ AUTOREACT', [`✅ Autoreact is now ${v?'ON - POUNDZ-MD will react to every message with a random emoji automatically':'OFF - POUNDZ-MD will no longer react to messages automatically for now'}`])); });
cmd({pattern:'autotyping', desc:'Autotyping', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autotyping',v); settings.set('autorecord',false); await reply(box('✅ AUTOTYPING', [`✅ Autotyping is now ${v?'ON - POUNDZ-MD will show typing indicator before replying to every message':'OFF - POUNDZ-MD will reply instantly without showing typing indicator for now'}`])); });
cmd({pattern:'autorecord', desc:'Autorecord', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autorecord',v); settings.set('autotyping',false); await reply(box('✅ AUTORECORD', [`✅ Autorecord is now ${v?'ON - POUNDZ-MD will show recording indicator when sending replies to users':'OFF - POUNDZ-MD will not show recording indicator when sending replies for now'}`])); });
cmd({pattern:'autostatus', desc:'Autostatus', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autostatus',v); await reply(box('✅ AUTOSTATUS', [`✅ Autostatus is now ${v?'ON - POUNDZ-MD will automatically view all status updates from your contacts':'OFF - POUNDZ-MD will no longer auto view status updates from contacts'}`])); });
cmd({pattern:'autoreadstatus', desc:'Autoread status', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autoreadstatus',v); settings.set('autostatus',v); await reply(box('✅ AUTOREAD STATUS', [`✅ Autoread status is now ${v?'ON - POUNDZ-MD will automatically read every status you receive from contacts':'OFF - POUNDZ-MD will no longer auto read status updates from contacts'}`])); });
cmd({pattern:'autolikestatus', desc:'Autolike status', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autolikestatus',v); await reply(box('✅ AUTOLIKE STATUS', [`✅ Autolike status is now ${v?'ON - POUNDZ-MD will automatically like every status with your chosen emoji':'OFF - POUNDZ-MD will no longer auto like status updates from contacts'}`])); });
cmd({pattern:'setlikeemoji', desc:'Set like emoji', category:'settings', owner:true}, async({reply,args})=>{ if(!args[0]) return reply(box('❤️ LIKE EMOJI', ['Example: .setlikeemoji 🔥 - This emoji will be used when POUNDZ-MD auto likes status updates'])); settings.set('autolikestatusemoji',args[0].trim()); await reply(box('✅ LIKE EMOJI', [`✅ Like emoji is now ${args[0].trim()} - POUNDZ-MD will use this emoji to like all status updates`])); });
cmd({pattern:'antivv', desc:'Antivv view once', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('antivv',v); await reply(box('✅ ANTIVV', [`✅ Antivv is now ${v?'ON - POUNDZ-MD will reveal view once photos and videos so owner can see them':'OFF - POUNDZ-MD will no longer reveal view once media, they will disappear normally'}`])); });
cmd({pattern:'chatbot', desc:'Chatbot AI', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('chatbot',v); await reply(box('✅ CHATBOT', [`✅ Chatbot is now ${v?'ON - POUNDZ-MD AI will reply to direct messages automatically using AI':'OFF - POUNDZ-MD AI will no longer reply automatically in direct messages'}`])); });
cmd({pattern:'bot', desc:'Bot on/off', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase(); if(v==='on'){ settings.set('botOff',false); await reply(box('✅ BOT ON', ['✅ Bot is now ON - POUNDZ-MD will reply to all commands and messages normally from now on'])); return; } if(v==='off'){ settings.set('botOff',true); await reply(box('✅ BOT OFF', ['✅ Bot is now OFF - POUNDZ-MD will not reply to anyone except owner until you turn it on again'])); return; } await reply(box('⚙️ BOT', [`Current bot status is: ${settings.get('botOff',false) ? 'OFF - Bot will not reply to users' : 'ON - Bot is replying normally to everyone'}`, 'Usage: .bot on or .bot off to change bot status'])); });
cmd({pattern:'alwaysonline', desc:'Always online', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('alwaysOnline',v); await reply(box('✅ ALWAYS ONLINE', [`✅ Always online is now ${v?'ON - POUNDZ-MD will always show as online even when you are not using it':'OFF - POUNDZ-MD will show normal online and offline status based on real activity'}`])); });
cmd({pattern:'autoblock', desc:'Autoblock callers', category:'settings', owner:true}, async({reply,args})=>{ const v=(args[0]||'on').toLowerCase()==='on'; settings.set('autoblock',v); await reply(box('✅ AUTOBLOCK', [`✅ Autoblock is now ${v?'ON - POUNDZ-MD will automatically block anyone who calls the bot number':'OFF - POUNDZ-MD will no longer block callers automatically, calls will only be rejected'}`])); });
cmd({pattern:'setbotname', desc:'Set bot name', category:'settings', owner:true}, async({reply,args})=>{ if(!args.length) return reply(box('🤖 BOTNAME', ['Example: .setbotname POUNDZ-MD - This name will show in menu as bot name for POUNDZ-MD'])); settings.set('botName',args.join(' ')); await reply(box('✅ BOTNAME', [`✅ Bot name is now ${args.join(' ')} - This name will show in .menu as bot name from now on`])); });
cmd({pattern:'setprefixes', desc:'Set prefixes', category:'settings', owner:true}, async({reply,args})=>{ if(!args.length) return reply(box('⌨️ PREFIXES', ['Example: .setprefixes . ! # - First one will be main prefix, others will also work for all commands'])); const arr=args; settings.set('prefixes',arr); settings.set('prefix',arr[0]); await reply(box('✅ PREFIXES', [`✅ Prefixes are now ${arr.join(' ')} - First one ${arr[0]} is main prefix, all prefixes will work for commands`])); });
cmd({pattern:'getsettings', alias:['settings','showsettings'], desc:'Show all settings', category:'settings', owner:true}, async({reply})=>{ const keys=['mode','prefix','welcome','goodbye','antilink','antibadword','antispam','antitag','antibot','autoread','autobio','anticall','autoreact','autotyping','autorecord','autostatus','autolikestatus','antivv','chatbot','botOff','alwaysOnline','autoblock','botName','ownerName','ownerNumber']; await reply(box('⚙️ ALL SETTINGS', keys.map(k=>`${k} = ${settings.get(k) ?? 'off'} - This is the current value saved in POUNDZ-MD settings`))); });
cmd({pattern:'resetsettings', desc:'Reset settings', category:'settings', owner:true}, async({reply,args})=>{ if((args[0]||'').toLowerCase()!=='yes') return reply(box('⚠️ RESET', ['This will reset all settings to default values - Confirm with .resetsettings yes - This action cannot be undone easily'])); ['welcome','goodbye','antilink','antibadword','antispam','antitag','antibot','autoread','autobio','anticall','autoreact','autotyping','autorecord','autostatus','autolikestatus','antivv','chatbot','botOff','alwaysOnline','autoblock'].forEach(k=>settings.set(k,false)); settings.set('mode','public'); settings.set('prefix','.'); await reply(box('✅ RESET DONE', ['✅ All settings have been reset to default - Mode is now public and prefix is now . for POUNDZ-MD bot'])); });
cmd({pattern:'ban', desc:'Ban user', category:'settings', owner:true}, async({reply,args})=>{ const n=(args[0]||'').replace(/[^0-9]/g,''); if(!n) return reply(box('🚫 BAN', ['Example: .ban 263776196948 - This user will be banned and POUNDZ-MD will ignore all messages from him'])); const banned=settings.get('banned')||[]; const jid=n+'@s.whatsapp.net'; if(!banned.includes(jid)){ banned.push(jid); settings.set('banned',banned); } await reply(box('✅ BANNED', [`🚫 +${n} has been banned successfully - POUNDZ-MD will now ignore all messages from this banned user`])); });
cmd({pattern:'unban', desc:'Unban user', category:'settings', owner:true}, async({reply,args})=>{ const n=(args[0]||'').replace(/[^0-9]/g,''); if(!n) return reply(box('✅ UNBAN', ['Example: .unban 263776196948 - This user will be unbanned and POUNDZ-MD will reply to him again'])); let banned=settings.get('banned')||[]; banned=banned.filter(x=>!String(x).includes(n)); settings.set('banned',banned); await reply(box('✅ UNBANNED', [`✅ +${n} has been unbanned successfully - POUNDZ-MD will now reply to this user normally again`])); });
cmd({pattern:'banlist', desc:'List banned', category:'settings', owner:true}, async({reply})=>{ const banned=settings.get('banned')||[]; await reply(box(`🚫 BANNED (${banned.length})`, banned.length ? banned.map(b=>`› ${b} - This user is banned and POUNDZ-MD ignores him`) : ['No banned users yet - Nobody is banned in POUNDZ-MD at the moment'])); });
cmd({pattern:'setbio', desc:'Set bio', category:'settings', owner:true}, async({reply,args,conn})=>{ if(!args.length) return reply(box('📝 SETBIO', ['Example: .setbio 🦋 POUNDZ-MD BEST BOT - This bio will show on bot profile for everyone to see'])); try{ await conn.updateProfileStatus(args.join(' ')); await reply(box('✅ BIO SET', [`✅ Bio is now: ${args.join(' ')} - POUNDZ-MD profile bio has been updated successfully for everyone`])); }catch(e){ await reply(box('❌ BIO FAILED', [`❌ Bio failed to update because: ${e.message} - Please try again with a shorter bio text`])); } });

module.exports = { handleCall };
console.log('[POUNDZ] settings loaded - FIXED - NO DUPLICATES');
