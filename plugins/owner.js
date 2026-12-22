const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');

const VALUES = {
  mode: ['public', 'private'],
  antilink: ['off', 'delete', 'kick'],
  antidelete: ['off', 'chat', 'dm'],
  welcome: ['on', 'off'],
  autoreadstatus: ['on', 'off'],
  anticall: ['on', 'off'],
};

// ===== YOUR ORIGINAL .set =====
cmd({ pattern: 'set', desc: 'Change a setting: .set <name> <value>', category: 'owner', owner: true },
  async ({ args, reply, prefix }) => {
    const [key, value] = [args[0]?.toLowerCase(), args[1]?.toLowerCase()];
    if (!key) {
      const s = settings.all();
      return reply(
        '*Settings*\n' +
        Object.entries(VALUES).map(([k, v]) => `• ${k}: *${s[k]}*  (${v.join(' | ')})`).join('\n') +
        `\n\nUsage: ${prefix}set <name> <value>`
      );
    }
    if (!VALUES[key]) return reply(`Unknown setting. Options: ${Object.keys(VALUES).join(', ')}`);
    if (!VALUES[key].includes(value)) return reply(`Value must be one of: ${VALUES[key].join(', ')}`);
    settings.set(key, value);
    reply(`✅ ${key} → *${value}*`);
  });

cmd({ pattern: 'setprefix', desc: 'Change the command prefix', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const p = args[0];
    if (!p || p.length > 3) return reply('Give a prefix of 1–3 characters, e.g. .setprefix !');
    settings.set('prefix', p);
    reply(`✅ Prefix is now *${p}*`);
  });

cmd({ pattern: 'broadcast', desc: 'Send a message to all groups', category: 'owner', owner: true },
  async ({ conn, text, reply }) => {
    if (!text) return reply('Give a message to broadcast.');
    const groups = Object.keys(await conn.groupFetchAllParticipating());
    let sent = 0;
    for (const id of groups) {
      await conn.sendMessage(id, { text: `📢 *Broadcast*\n\n${text}` }).then(() => sent++).catch(() => {});
      await new Promise((r) => setTimeout(r, 1500));
    }
    reply(`📢 Sent to ${sent}/${groups.length} groups.`);
  });

cmd({ pattern: 'shutdown', desc: 'Stop the bot', category: 'owner', owner: true },
  async ({ reply }) => { await reply('🛑 Shutting down...'); process.exit(0); });

cmd({ pattern: 'session', desc: 'Send your SESSION_ID to the bot chat (keep it secret)', category: 'owner', owner: true },
  async ({ conn, reply }) => {
    const fs = require('fs');
    const path = require('path');
    const { encodeSessionId } = require('../lib/sessionLoader');
    const creds = path.join(__dirname, '..', 'sessions', 'creds.json');
    if (!fs.existsSync(creds)) return reply('No saved session found.');
    const me = `${conn.user.id.split(':')[0].split('@')[0]}@s.whatsapp.net`;
    await conn.sendMessage(me, { text: encodeSessionId(fs.readFileSync(creds)) });
    reply('🔐 Sent to your own chat. It is a full login: never share it, and delete the message after saving it.');
  });

cmd({ pattern: 'update', alias: ['upgrade'], desc: 'Install the latest version (.update check = look only)', category: 'owner', owner: true },
  async ({ args, reply }) => {
    const updater = require('../lib/updater');
    const short = (s) => (s || 'unknown').slice(0, 7);
    const v = (x) => (x ? `v${x}` : 'unknown');
    try {
      const info = await updater.checkUpdate();
      if (!info.hasUpdate) {
        return reply(`✅ Already on the latest version\n📦 ${v(info.currentVersion)} (${short(info.current)})`);
      }
      const change = `📦 ${v(info.currentVersion)} → ${v(info.latestVersion)}\n🔖 ${short(info.current)} → ${short(info.latest.sha)}\n📝 ${info.latest.message}`;
      if (args[0]?.toLowerCase() === 'check') {
        return reply(`🆕 Update available\n\n${change}\n\nSend .update to install.`);
      }
      await reply(`⬇️ Updating...\n\n${change}`);
      const r = await updater.applyUpdate(info.latest);
      await reply(`✅ Updated to ${v(r.newVersion)}${r.depsInstalled ? ' (dependencies reinstalled)' : ''}\nRestarting...`);
      setTimeout(() => process.exit(0), 1500);
    } catch (e) {
      reply(`❌ Update failed: ${e.message}`);
    }
  });

// ============================================================
// ===== ADDED - 40+ MORE OWNER COMMANDS IN SAME STYLE =====
// ============================================================

const get = (k, def='') => { try{ return settings.get(k) ?? settings.all()[k] ?? def; }catch{ return def; } };

// ----- AUTOBIO ENGINE -----
let autobioTimer = null;
function startAutobio(conn){
  if(autobioTimer) clearInterval(autobioTimer);
  const interval = parseInt(get('autobioInterval','60000')) || 60000;
  autobioTimer = setInterval(async ()=>{
    try{
      if(get('autobio')!=='on') return;
      const now = new Date();
      const tz = get('timezone','Africa/Harare');
      const time = now.toLocaleTimeString('en-GB',{timeZone: tz, hour:'2-digit', minute:'2-digit'});
      const date = now.toLocaleDateString('en-GB',{timeZone: tz});
      const uptime = `${Math.floor(process.uptime()/3600)}h ${Math.floor(process.uptime()%3600/60)}m`;
      const tpl = get('autobioText','');
      const config = require('../config');
      let bio;
      if(tpl){ bio = tpl.replaceAll('{time}',time).replaceAll('{date}',date).replaceAll('{uptime}',uptime).replaceAll('{bot}', get('botName')||config.BOT_NAME).replaceAll('{owner}', get('ownerName')||config.OWNER_NAME).replaceAll('{mode}', get('mode','public')); }
      else {
        const bios = [
          `⏰ ${time} | ${(get('botName')||'POUNDZ-XMD')} ONLINE ⚡ | Dev: ${(get('ownerName')||'Dev Poundz')}`,
          `📅 ${date} | ⏱ Uptime: ${uptime} | ${(get('botName')||'POUNDZ-XMD')} 🔥`,
          `👑 ${(get('botName')||'POUNDZ-XMD')} | Mode: ${get('mode','public')} | By ${(get('ownerName')||'Dev Poundz')} 💎`,
          `⚡ ${(get('botName')||'POUNDZ-XMD')} - Fastest Bot in Zim | ${time} | ${date}`
        ];
        bio = bios[Math.floor(Date.now()/interval)%bios.length];
      }
      await conn.updateProfileStatus(bio.slice(0,139));
    }catch(e){ console.log('[AUTOBIO FAIL]', e.message); }
  }, interval);
}
function stopAutobio(){ if(autobioTimer){ clearInterval(autobioTimer); autobioTimer=null; } }
module.exports.initAutobio = (conn) => { if(get('autobio')==='on') startAutobio(conn); };

// ----- SETTINGS - EXTRA -----
cmd({ pattern: 'settings', alias: ['setting'], desc: 'Show all settings', category: 'owner', owner: true }, async ({ reply }) => {
  const s = settings.all();
  reply(`⚙️ *POUNDZ-XMD SETTINGS*\n\n🤖 Bot: ${s.botName || 'POUNDZ-XMD'}\n👑 Owner: ${s.ownerName || 'Dev Poundz'}\n⌨️ Prefix: ${s.prefix || '.'}\n🌐 Mode: ${s.mode}\n🔗 Antilink: ${s.antilink}\n🚫 Antidelete: ${s.antidelete}\n👋 Welcome: ${s.welcome}\n👀 Autoreadstatus: ${s.autoreadstatus}\n📞 Anticall: ${s.anticall}\n📝 Autobio: ${s.autobio || 'off'}\n📝 Bio: ${s.bio || 'Not set'}\n\nUse: .set <name> <value>\n.setbotname POUNDZ V2\n.setautobio on`);
});
cmd({ pattern: 'setbotname', desc: 'Change bot name', category: 'owner', owner: true }, async ({ text, reply }) => { if(!text) return reply('Usage: .setbotname POUNDZ V2'); settings.set('botName', text); reply(`✅ Bot name: *${text}*`); });
cmd({ pattern: 'setownername', desc: 'Change owner name', category: 'owner', owner: true }, async ({ text, reply }) => { if(!text) return reply('Usage: .setownername Dev Poundz'); settings.set('ownerName', text); reply(`✅ Owner: *${text}*`); });
cmd({ pattern: 'setmode', desc: 'Change mode: public/private', category: 'owner', owner: true }, async ({ args, reply }) => { const m=args[0]?.toLowerCase(); if(!['public','private'].includes(m)) return reply('Use: .setmode public / private'); settings.set('mode', m); reply(`✅ Mode: *${m}*`); });
cmd({ pattern: 'public', desc: 'Set public', category: 'owner', owner: true }, async ({ reply }) => { settings.set('mode','public'); reply('✅ PUBLIC - everyone can use'); });
cmd({ pattern: 'private', desc: 'Set private', category: 'owner', owner: true }, async ({ reply }) => { settings.set('mode','private'); reply('✅ PRIVATE - only you'); });
cmd({ pattern: 'setownernumber', alias: ['setnumber'], desc: 'Change owner number', category: 'owner', owner: true }, async ({ text, reply }) => { const n=text.replace(/[^0-9]/g,''); settings.set('ownerNumber', n); reply(`✅ Owner number: +${n}`); });
cmd({ pattern: 'setwelcome', desc: 'Welcome on/off', category: 'owner', owner: true }, async ({ args, reply }) => { const v=args[0]?.toLowerCase(); if(!['on','off'].includes(v)) return reply('Use: .setwelcome on/off'); settings.set('welcome', v); reply(`✅ Welcome: ${v}`); });
cmd({ pattern: 'setgoodbye', desc: 'Goodbye on/off', category: 'owner', owner: true }, async ({ args, reply }) => { const v=args[0]?.toLowerCase(); settings.set('goodbye', v==='on'?'on':'off'); reply(`✅ Goodbye: ${v}`); });
cmd({ pattern: 'setwelcomemsg', desc: 'Custom welcome msg', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('welcomeMsg', text); reply(`✅ Welcome Msg:\n${text}`); });
cmd({ pattern: 'setgoodbyemsg', desc: 'Custom goodbye msg', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('goodbyeMsg', text); reply(`✅ Goodbye Msg:\n${text}`); });
cmd({ pattern: 'setbio', alias: ['setstatus'], desc: 'Set bot bio', category: 'owner', owner: true }, async ({ conn, text, reply }) => { if(!text) return reply('Usage: .setbio POUNDZ - Fastest Bot 🔥'); try{ await conn.updateProfileStatus(text); }catch{} settings.set('bio', text); reply(`✅ Bio:\n${text}`); });
cmd({ pattern: 'setbotpp', alias: ['setpp'], desc: 'Set bot PP - reply to image', category: 'owner', owner: true }, async ({ reply }) => reply('🖼️ Reply to an image with .setbotpp'));
cmd({ pattern: 'setfooter', desc: 'Set footer', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('footer', text||'POUNDZ-XMD'); reply(`✅ Footer: ${text}`); });
cmd({ pattern: 'setmenu', desc: 'Menu style 1/2/3', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('menuStyle', text||'1'); reply(`✅ Menu style: ${text}`); });
cmd({ pattern: 'setchannel', desc: 'Set channel link', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('channel', text); reply(`✅ Channel: ${text}`); });
cmd({ pattern: 'setgroup', desc: 'Set support group', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('supportGroup', text); reply(`✅ Support Group: ${text}`); });
cmd({ pattern: 'setgithub', desc: 'Set github', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('github', text); reply(`✅ GitHub: ${text}`); });
cmd({ pattern: 'setautoview', alias: ['autoview'], desc: 'Auto view status', category: 'owner', owner: true }, async ({ args, reply }) => { settings.set('autoView', args[0]==='on'?'on':'off'); reply(`✅ AutoView: ${args[0]}`); });
cmd({ pattern: 'setautoread', alias: ['autoread'], desc: 'Auto read', category: 'owner', owner: true }, async ({ args, reply }) => { settings.set('autoRead', args[0]==='on'?'on':'off'); reply(`✅ AutoRead: ${args[0]}`); });
cmd({ pattern: 'setautoreact', desc: 'Auto react', category: 'owner', owner: true }, async ({ args, reply }) => { settings.set('autoReact', args[0]==='on'?'on':'off'); reply(`✅ AutoReact: ${args[0]}`); });
cmd({ pattern: 'setautotype', desc: 'Auto typing', category: 'owner', owner: true }, async ({ args, reply }) => { settings.set('autoTyping', args[0]==='on'?'on':'off'); reply(`✅ AutoTyping: ${args[0]}`); });
cmd({ pattern: 'setautorecording', desc: 'Auto recording', category: 'owner', owner: true }, async ({ args, reply }) => { settings.set('autoRecording', args[0]==='on'?'on':'off'); reply(`✅ AutoRecording: ${args[0]}`); });
cmd({ pattern: 'setantilink', alias: ['antilink'], desc: 'Antilink off/delete/kick', category: 'owner', owner: true }, async ({ args, reply }) => { const v=args[0]?.toLowerCase(); if(!['off','delete','kick'].includes(v)) return reply('Use: .setantilink off/delete/kick'); settings.set('antilink', v); reply(`✅ AntiLink: ${v}`); });
cmd({ pattern: 'setantidelete', alias: ['antidelete'], desc: 'Antidelete off/chat/dm', category: 'owner', owner: true }, async ({ args, reply }) => { const v=args[0]?.toLowerCase(); if(!['off','chat','dm'].includes(v)) return reply('Use: .setantidelete off/chat/dm'); settings.set('antidelete', v); reply(`✅ AntiDelete: ${v}`); });
cmd({ pattern: 'setantiviewonce', alias: ['antiviewonce'], desc: 'Anti view once', category: 'owner', owner: true }, async ({ args, reply }) => { settings.set('antiviewonce', args[0]==='on'?'on':'off'); reply(`✅ AntiViewOnce: ${args[0]}`); });
cmd({ pattern: 'setanticall', alias: ['anticall'], desc: 'Anticall on/off', category: 'owner', owner: true }, async ({ args, reply }) => { settings.set('anticall', args[0]==='on'?'on':'off'); reply(`✅ AntiCall: ${args[0]}`); });
cmd({ pattern: 'setantibadword', desc: 'Anti badword', category: 'owner', owner: true }, async ({ args, reply }) => { settings.set('antibadword', args[0]==='on'?'on':'off'); reply(`✅ AntiBadword: ${args[0]}`); });
cmd({ pattern: 'setautoreply', alias: ['autoreply'], desc: 'Auto reply text', category: 'owner', owner: true }, async ({ text, reply }) => { if(text.toLowerCase()==='on'){ settings.set('autoReplyOn','on'); return reply('✅ AutoReply ON'); } if(text.toLowerCase()==='off'){ settings.set('autoReplyOn','off'); return reply('✅ AutoReply OFF'); } settings.set('autoReplyText', text); settings.set('autoReplyOn','on'); reply(`✅ AutoReply: ${text}`); });
cmd({ pattern: 'setwelcomeimage', desc: 'Welcome image link', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('welcomeImage', text); reply(`✅ Welcome Image: ${text}`); });
cmd({ pattern: 'setgoodbyeimage', desc: 'Goodbye image', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('goodbyeImage', text); reply(`✅ Goodbye Image: ${text}`); });
cmd({ pattern: 'setmenuimage', alias: ['setbotimage'], desc: 'Menu image', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('menuImage', text); reply(`✅ Menu Image: ${text}`); });
cmd({ pattern: 'settimezone', alias: ['timezone'], desc: 'Timezone', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('timezone', text||'Africa/Harare'); reply(`✅ Timezone: ${text}`); });
cmd({ pattern: 'setlanguage', alias: ['setlang'], desc: 'Language', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('language', text.toLowerCase()); reply(`✅ Language: ${text}`); });
cmd({ pattern: 'setcurrency', desc: 'Currency', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('currency', text.toUpperCase()); reply(`✅ Currency: ${text}`); });
cmd({ pattern: 'setcountry', desc: 'Country', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('country', text); reply(`✅ Country: ${text}`); });
cmd({ pattern: 'setcity', desc: 'City', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('city', text); reply(`✅ City: ${text}`); });
cmd({ pattern: 'setworkmode', desc: 'Work mode', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('workMode', text.toLowerCase()); reply(`✅ Work Mode: ${text}`); });
cmd({ pattern: 'setonline', desc: 'Always online', category: 'owner', owner: true }, async ({ args, reply }) => { settings.set('alwaysOnline', args[0]==='on'?'on':'off'); reply(`✅ Always Online: ${args[0]}`); });
cmd({ pattern: 'setreadreceipts', alias: ['blueticks'], desc: 'Blue ticks', category: 'owner', owner: true }, async ({ args, reply }) => { settings.set('readReceipts', args[0]==='on'?'on':'off'); reply(`✅ Blue Ticks: ${args[0]}`); });
cmd({ pattern: 'setsession', desc: 'Session name', category: 'owner', owner: true }, async ({ text, reply }) => { settings.set('sessionName', text); reply(`✅ Session: ${text}`); });
cmd({ pattern: 'resetsettings', desc: 'Reset settings', category: 'owner', owner: true }, async ({ reply }) => { settings.set('botName','POUNDZ-XMD'); settings.set('prefix','.'); settings.set('mode','public'); reply('✅ Settings reset'); });

// ----- AUTOBIO -----
cmd({ pattern: 'setautobio', alias: ['autobio'], desc: 'Autobio on/off', category: 'owner', owner: true }, async ({ conn, args, reply }) => {
  const v=args[0]?.toLowerCase();
  if(v==='on'){ settings.set('autobio','on'); startAutobio(conn); return reply(`✅ *AUTOBIO ON* ⚡\nEvery ${parseInt(get('autobioInterval','60000'))/1000}s`); }
  if(v==='off'){ settings.set('autobio','off'); stopAutobio(); return reply('✅ *AUTOBIO OFF*'); }
  return reply('Usage:\n.setautobio on\n.setautobio off');
});
cmd({ pattern: 'setautobiotext', alias: ['autobiotext'], desc: 'Custom autobio text', category: 'owner', owner: true }, async ({ text, reply }) => { if(!text) return reply('Usage: .setautobiotext ⚡ {bot} | {time} | {date} | Uptime {uptime} | By {owner}'); settings.set('autobioText', text); reply(`✅ Autobio text:\n${text}\n\nVars: {time} {date} {uptime} {bot} {owner} {mode}`); });
cmd({ pattern: 'setautobiointerval', alias: ['autobiointerval'], desc: 'Autobio interval in seconds', category: 'owner', owner: true }, async ({ conn, args, reply }) => { const s=parseInt(args[0]); if(!s||s<30) return reply('Usage: .setautobiointerval 60 - min 30'); settings.set('autobioInterval', String(s*1000)); if(get('autobio')==='on') startAutobio(conn); reply(`✅ Autobio every ${s}s`); });
cmd({ pattern: 'autobiostatus', alias: ['biostatus'], desc: 'Autobio status', category: 'owner', owner: true }, async ({ reply }) => reply(`📝 *AUTOBIO*\nStatus: ${get('autobio','off')}\nInterval: ${parseInt(get('autobioInterval','60000'))/1000}s\nText: ${get('autobioText')||'Default'}\nTimezone: ${get('timezone','Africa/Harare')}`));

// ----- OWNER TOOLS -----
cmd({ pattern: 'bc', alias: ['broadcast2'], desc: 'Broadcast short', category: 'owner', owner: true }, async ({ conn, text, reply }) => { if(!text) return reply('Use: .bc Hello'); const groups=Object.keys(await conn.groupFetchAllParticipating()); for(const id of groups){ await conn.sendMessage(id,{text:`📢 *Broadcast*\n\n${text}`}).catch(()=>{}); await new Promise(r=>setTimeout(r,1000)); } reply(`📢 Sent to ${groups.length} groups`); });
cmd({ pattern: 'block', desc: 'Block user - reply', category: 'owner', owner: true }, async ({ conn, mek, reply }) => { try{ const t=mek.message?.extendedTextMessage?.contextInfo?.participant; if(!t) return reply('Reply to user to block'); await conn.updateBlockStatus(t,'block'); reply('🚫 Blocked'); }catch{ reply('❌ Failed'); } });
cmd({ pattern: 'unblock', desc: 'Unblock user', category: 'owner', owner: true }, async ({ conn, mek, reply }) => { try{ const t=mek.message?.extendedTextMessage?.contextInfo?.participant; if(!t) return reply('Reply to unblock'); await conn.updateBlockStatus(t,'unblock'); reply('✅ Unblocked'); }catch{ reply('❌ Failed'); } });
cmd({ pattern: 'join', desc: 'Join group via link', category: 'owner', owner: true }, async ({ conn, text, reply }) => { if(!text) return reply('Usage: .join https://chat.whatsapp.com/xxx'); try{ await conn.groupAcceptInvite(text.split('/').pop()); reply('✅ Joined'); }catch{ reply('❌ Failed'); } });
cmd({ pattern: 'leave', desc: 'Leave group', category: 'owner', owner: true }, async ({ conn, from, reply }) => { await reply('👋 Leaving...'); await conn.groupLeave(from); });
cmd({ pattern: 'restart', alias: ['reboot'], desc: 'Restart bot', category: 'owner', owner: true }, async ({ reply }) => { await reply('♻️ Restarting...'); setTimeout(()=>process.exit(0),1000); });
cmd({ pattern: 'clearsession', desc: 'Clear session info', category: 'owner', owner: true }, async ({ reply }) => reply('🧹 Delete session folder manually on panel to clear session'));
cmd({ pattern: 'getsettings', desc: 'Get settings', category: 'owner', owner: true }, async ({ reply }) => { const s=settings.all(); reply(`⚙️ Bot: ${s.botName||'POUNDZ-XMD'}\nPrefix: ${s.prefix||'.'}\nMode: ${s.mode}`); });
cmd({ pattern: 'ownerinfo', desc: 'Owner info', category: 'owner', owner: true }, async ({ reply }) => { cons
