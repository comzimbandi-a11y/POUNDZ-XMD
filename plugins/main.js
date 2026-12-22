const { cmd } = require('../lib/registry');
const config = require('../config');
const { runtime } = require('../lib/utils');
const settings = require('../lib/settings');
const fs = require('fs');

// 200 COMMANDS - POUNDZ-XMD + SETTINGS + AUTOBIO
// Format: [pattern, category, reply]

const list = [
// ===== FUN - 1 to 30 =====
['joke','fun','😂 Why did the chicken cross the road? To escape POUNDZ-XMD 😭'],
['meme','fun','🤣 Meme loading... you are the meme bro'],
['roast','fun','🔥 You so slow, even WhatsApp status loads faster than you'],
['compliment','fun','✨ You are actually that person, no lies 💯'],
['pickup','fun','😏 Are you WiFi? Cause I\'m feeling the connection'],
['truth','fun','👀 Truth: Tell us your biggest secret in the group'],
['dare','fun','🔥 Dare: Change your DP to the group admin for 1 hour'],
['ship','fun','💘 Ship result: 98% - You two look good together'],
['love','fun','❤️ Love meter: 87% - Strong connection'],
['hate','fun','💔 Hate meter: 2% - You are loved bro'],
['gay','fun','🏳️‍🌈 Gay meter: Calculating... 12% 😂'],
['simp','fun','🥺 Simp meter: 95% - You are down bad'],
['stupid','fun','🧠 Stupid meter: 99% - Certified 😭'],
['smart','fun','🧠 Smart meter: 92% - Big brain'],
['beautiful','fun','😍 Beautiful meter: 100% - No debate'],
['ugly','fun','😭 Ugly meter: 0% - You are lying, you fine'],
['rich','fun','💰 Rich meter: Loading... Come back in 2030'],
['poor','fun','💸 Poor meter: We all broke, stay strong'],
['lucky','fun','🍀 Lucky number today: 7'],
['unlucky','fun','😩 Unlucky today, stay home'],
['fact','fun','🧠 Fact: Honey never expires. Like your ex\'s texts'],
['quote','fun','💭 "Don\'t quit. POUNDZ never quits." - Dev Poundz'],
['motivate','fun','🔥 Keep going. Your breakthrough is near!'],
['affirmation','fun','✨ You are enough. You are growing. You are winning.'],
['goodmorning','fun','☀️ Good Morning! Have a blessed day ❤️'],
['goodnight','fun','🌙 Good Night! Sleep well, dream big'],
['hello','fun','👋 Hello! POUNDZ-XMD is here'],
['hi','fun','👋 Hi hi! What\'s up?'],
['bye','fun','👋 Bye bye! Come back soon'],
['welcome','fun','🎉 Welcome to the group! Read rules please'],

// ===== GAMES - 31 to 60 =====
['dice','games','🎲 You rolled: 4'],
['coinflip','games','🪙 Coin: HEADS! You win'],
['slot','games','🎰 | 🍒 | 🍋 | 🍒 | - Try again!'],
['rps','games','✊✋✌️ Rock Paper Scissors! Type: .rps rock'],
['guess','games','🎯 Guess a number 1-10. I\'m thinking of 7'],
['quiz','games','❓ Quiz: What is 2+2? A)3 B)4 C)5'],
['riddle','games','🧩 Riddle: What has keys but can\'t open doors? A piano!'],
['wouldyou','games','🤔 Would you rather be rich or famous?'],
['neverhave','games','🍻 Never Have I Ever: Fallen in love...'],
['tictactoe','games','❌⭕ TicTacToe started! Use .ttt to play'],
['hangman','games','🔤 Hangman: _ _ _ _ - Guess a letter'],
['math','games','🧮 Math: 12 x 8 = ?'],
['fasttype','games','⌨️ Fast Type: "POUNDZ IS THE BEST" - who types first?'],
['emoji','games','😀😂😍 Emoji game: Guess the movie 🎬'],
['trivia','games','🏆 Trivia: Capital of Zimbabwe? Harare!'],
['word','games','📝 Word game: Start with "P" - Poundz'],
['bingo','games','🎱 Bingo! B-12, I-22, N-35'],
['lotto','games','🎟️ Lotto numbers: 7, 14, 22, 31, 45'],
['spin','games','🎡 Spinning... You won a shoutout!'],
['challenge','games','🔥 Challenge: Do 10 pushups now!'],
['battle','games','⚔️ Battle started! You vs Bot - You win!'],
['duel','games','🤺 Duel! You drew faster!'],
['race','games','🏁 Race: You finished 1st!'],
['hunt','games','🏹 Hunt: You found gold!'],
['fish','games','🎣 Fishing: You caught a big fish!'],
['mine','games','⛏️ Mining: You found diamonds!'],
['farm','games','🌾 Farming: Harvest ready!'],
['cook','games','🍳 Cooking: Sadza + Beef ready!'],
['king','games','👑 You are King for today!'],
['queen','games','👸 You are Queen for today!'],

// ===== TOOLS - 61 to 90 =====
['calc','tools','🧮 Use: .calc 2+2 - I will calculate for you'],
['weather','tools','🌤️ Weather in Harare: Sunny, 26°C'],
['time','tools','🕒 Time check: Use .time Harare'],
['date','tools','📅 Today is a good day to win'],
['translate','tools','🌍 Translate: .tr en Hello = Hello'],
['qr','tools','📷 QR: Send text to make QR'],
['shortlink','tools','🔗 Shortlink: Paste long link'],
['screenshot','tools','📸 Screenshot: Send a link'],
['ip','tools','🌐 IP lookup: Send IP to check'],
['whois','tools','🔍 Whois: Send domain to check'],
['password','tools','🔐 New password: Poundz@2026! - Change it!'],
['random','tools','🎲 Random number: 42'],
['color','tools','🎨 Random color: #FF5733'],
['binary','tools','💻 Binary: 01010000 = P'],
['morse','tools','📡 Morse: ... --- ... = SOS'],
['base64','tools','🔤 Base64: Encode your text'],
['reverse','tools','🔄 Reverse: Type text to reverse'],
['upper','tools','🔠 UPPER: TYPE TEXT'],
['lower','tools','🔡 lower: type text'],
['count','tools','🔢 Count: I counted your words!'],
['age','tools','🎂 Age calc: Send your birth year'],
['bmi','tools','⚖️ BMI: Send weight/height'],
['currency','tools','💱 Currency: 1 USD = 26 ZiG (approx)'],
['unit','tools','📏 Unit converter: 1km = 1000m'],
['timer','tools','⏲️ Timer started: 5 mins'],
['stopwatch','tools','⏱️ Stopwatch started'],
['reminder','tools','⏰ Reminder set! I will remind you'],
['note','tools','📝 Note saved!'],
['todo','tools','✅ Todo added!'],
['alarm','tools','🔔 Alarm set for tomorrow 6AM'],

// ===== UTILITY - 91 to 120 =====
['id','utility','🆔 Your ID is in the quoted message'],
['jid','utility','🆔 JID check done'],
['getpp','utility','🖼️ Send me a profile pic request'],
['info','utility','ℹ️ Bot info: POUNDZ-XMD by Dev Poundz'],
['report','utility','🚨 Report sent to owner'],
['request','utility','📩 Request sent to Dev Poundz'],
['suggest','utility','💡 Suggestion noted! Thanks'],
['feedback','utility','⭐ Feedback received!'],
['bug','utility','🐛 Bug reported to owner'],
['donate','utility','💰 Donate to support POUNDZ-XMD ❤️'],
['support','utility','🆘 Support: Contact Dev Poundz'],
['rules','utility','📜 Rules: 1. No spam 2. Respect all 3. No porn'],
['rules2','utility','📜 Group Rules: Be kind, no links without permission'],
['about','utility','🤖 About: POUNDZ-XMD - Fastest WhatsApp Bot in Zim'],
['contact','utility','📞 Contact owner for support'],
['social','utility','📱 Follow Dev Poundz on all platforms'],
['github','utility','💻 GitHub: POUNDZ-XMD repo'],
['youtube','utility','▶️ YouTube: Dev Poundz'],
['tiktok','utility','🎵 TikTok: @devpoundz'],
['instagram','utility','📸 Instagram: @devpoundz'],
['facebook','utility','📘 Facebook: Dev Poundz'],
['whatsapp','utility','💬 WhatsApp Channel: POUNDZ-XMD'],
['channel','utility','📢 Channel: Join POUNDZ-XMD channel'],
['group','utility','👥 Group link: Ask owner'],
['invite','utility','🔗 Invite link sent'],
['link','utility','🔗 Group link: Check description'],
['admins','utility','👑 Admins: Tagging all admins'],
['members','utility','👥 Members count: Check group info'],
['profile','utility','👤 Profile: You are a legend'],
['status','utility','📊 Status: Bot is Online ✅'],
['server','utility','🖥️ Server: Online, Fast, Stable'],

// ===== DOWNLOAD / SEARCH / AI - 121 to 150 =====
['song','download','🎵 Song downloader: Send song name'],
['video','download','🎬 Video downloader: Send link'],
['play','download','▶️ Play: Send song name to play'],
['ytmp3','download','🎵 YTMP3: Send YouTube link'],
['ytmp4','download','🎬 YTMP4: Send YouTube link'],
['tiktokdl','download','🎵 TikTok DL: Send TikTok link'],
['fbdl','download','📘 FB DL: Send Facebook link'],
['igdl','download','📸 IG DL: Send Instagram link'],
['twitterdl','download','🐦 Twitter DL: Send X link'],
['pinterest','download','📌 Pinterest DL: Send link'],
['apk','download','📱 APK DL: Send app name'],
['image','search','🖼️ Image search: Send what to search'],
['google','search','🔍 Google: Send query'],
['lyrics','search','🎤 Lyrics: Send song name'],
['news','search','📰 News: Latest headlines loading...'],
['wiki','search','📚 Wikipedia: Send topic'],
['define','search','📖 Define: Send word to define'],
['movie','search','🎬 Movie: Send movie name'],
['series','search','📺 Series: Send series name'],
['animeinfo','search','🍥 Anime info: Send anime name'],
['gpt','ai','🤖 GPT: Ask me anything!'],
['ai','ai','🤖 AI: How can I help?'],
['ask','ai','❓ Ask: Send your question'],
['chat','ai','💬 Chat: Let\'s talk!'],
['imagine','ai','🎨 Imagine: Send prompt to generate image'],
['draw','ai','🎨 Draw: Send what to draw'],
['story','ai','📖 Story: Once upon a time...'],
['poem','ai','✍️ Poem: Roses are red, Poundz is best'],
['essay','ai','📝 Essay: Send topic'],
['code','ai','💻 Code: Send what code you need'],

// ===== ANIME - 151 to 175 =====
['anime','anime','🍥 Anime: Naruto is GOAT!'],
['naruto','anime','🍥 Naruto Uzumaki - Believe it!'],
['luffy','anime','🏴‍☠️ Luffy - I\'m gonna be King of Pirates!'],
['goku','anime','🔥 Goku - Kamehameha!'],
['gojo','anime','👁️ Gojo - Infinity!'],
['itachi','anime','🐦 Itachi - True legend'],
['sasuke','anime','⚡ Sasuke - Avenger'],
['sukuna','anime','👹 Sukuna - King of Curses'],
['tanjiro','anime','⚔️ Tanjiro - Water Breathing!'],
['nezuko','anime','🎋 Nezuko - Cute demon'],
['zenitsu','anime','⚡ Zenitsu - Thunder Breathing!'],
['inosuke','anime','🐗 Inosuke - Beast!'],
['levi','anime','🗡️ Levi - Clean freak + Strongest'],
['eren','anime','🔥 Eren - Freedom!'],
['mikasa','anime','❤️ Mikasa - Eren...'],
['deku','anime','💚 Deku - One For All!'],
['bakugo','anime','💥 Bakugo - DIE!'],
['todoroki','anime','❄️🔥 Todoroki - Half Cold Half Hot'],
['onepiece','anime','🏴‍☠️ One Piece is real!'],
['bleach','anime','⚔️ Bleach - Bankai!'],
['jujutsu','anime','👹 Jujutsu Kaisen - Domain Expansion!'],
['demonslayer','anime','⚔️ Demon Slayer - Total Concentration!'],
['aot','anime','🗡️ Attack On Titan - Shinzou wo Sasageyo!'],
['dragonball','anime','🐉 Dragon Ball - Super Saiyan!'],
['waifu','anime','💖 Waifu: You are my waifu 😍'],

// ===== MISC / OWNER / MEDIA - 176 to 200 =====
['sticker','sticker','🏷️ Sticker: Reply to image to make sticker'],
['take','sticker','🏷️ Take: Steal this sticker'],
['sticker2','sticker','🏷️ Sticker maker active'],
['toimg','convert','🖼️ ToImg: Reply to sticker to convert'],
['tovideo','convert','🎬 ToVideo: Reply to sticker'],
['tomp3','convert','🎵 ToMp3: Reply to video'],
['toaudio','convert','🔊 ToAudio: Converting...'],
['tourl','convert','🔗 ToUrl: Uploading image...'],
['attp','convert','✨ ATTP: Send text for animated sticker'],
['ttp','convert','✨ TTP: Send text for sticker'],
['emojimix','convert','😀+😂 Emojimix: Send 2 emojis'],
['fancy','convert','✨ Fancy text: 𝐏𝐎𝐔𝐍𝐃𝐙'],
['small','convert','ᴘᴏᴜɴᴅᴢ Small text generator'],
['style','convert','🎨 Style: Choose your font style'],
['kick','admin','👢 Kick: Reply to user to kick'],
['add','admin','➕ Add: Send number to add'],
['promote','admin','👑 Promote: Reply to promote to admin'],
['demote','admin','📉 Demote: Reply to demote'],
['mute','admin','🔇 Mute: Group muted'],
['unmute','admin','🔊 Unmute: Group unmuted'],
['close','admin','🔒 Close: Only admins can send'],
['open','admin','🔓 Open: Everyone can send'],
['tagall','group','📢 Tagging all members! @everyone'],
['hidetag','group','👻 Hidetag: Secret tag'],
['setname','group','✏️ SetName: Group name changed'],
['setdesc','group','📝 SetDesc: Description updated'],
];

for (const [pattern, category, text] of list) {
  cmd({ pattern, category, desc: text.slice(0, 50) }, async ({ reply }) => reply(text));
}

console.log(`[POUNDZ] Loaded ${list.length} extra commands`);

// ============================================================
// ===== ADDED IN THIS FILE - SETTINGS + AUTOBIO =====
// ============================================================

const isOwner = (sender) => {
  const num = (sender||'').split('@')[0].replace(/[^0-9]/g,'');
  return config.OWNER_NUMBERS.includes(num);
};
const saveSet = (k,v) => {
  try{
    if(settings.set) return settings.set(k,v);
    let d={}; if(fs.existsSync('./lib/settings.json')) d=JSON.parse(fs.readFileSync('./lib/settings.json','utf8'));
    d[k]=v; fs.writeFileSync('./lib/settings.json', JSON.stringify(d,null,2));
  }catch(e){}
};
const getSet = (k,def='') => { try{ return settings.get(k) || def; }catch{ return def; } };

// --- AUTOBIO ENGINE ---
let autobioTimer = null;
function startAutobio(conn){
  if(autobioTimer) clearInterval(autobioTimer);
  const interval = parseInt(getSet('autobioInterval','60000')) || 60000;
  autobioTimer = setInterval(async ()=>{
    try{
      if(getSet('autobio')!=='on') return;
      const now = new Date();
      const time = now.toLocaleTimeString('en-GB',{timeZone: getSet('timezone','Africa/Harare'), hour:'2-digit', minute:'2-digit'});
      const date = now.toLocaleDateString('en-GB',{timeZone: getSet('timezone','Africa/Harare')});
      const uptime = `${Math.floor(process.uptime()/3600)}h ${Math.floor(process.uptime()%3600/60)}m`;
      const tpl = getSet('autobioText','');
      let bio;
      if(tpl){ bio = tpl.replace('{time}',time).replace('{date}',date).replace('{uptime}',uptime).replace('{bot}',config.BOT_NAME).replace('{owner}',config.OWNER_NAME).replace('{mode}',getSet('mode','public')); }
      else {
        const bios = [
          `⏰ ${time} | ${config.BOT_NAME} ONLINE ⚡ | Dev: ${config.OWNER_NAME}`,
          `📅 ${date} | ⏱ Uptime: ${uptime} | ${config.BOT_NAME} 🔥`,
          `👑 ${config.BOT_NAME} | Mode: ${getSet('mode','public')} | By ${config.OWNER_NAME} 💎`,
          `⚡ ${config.BOT_NAME} - Fastest Bot in Zim | ${time} | ${date}`
        ];
        bio = bios[Math.floor(Date.now()/interval)%bios.length];
      }
      await conn.updateProfileStatus(bio.slice(0,139));
      console.log('[AUTOBIO]', bio);
    }catch(e){ console.log('[AUTOBIO FAIL]', e.message); }
  }, interval);
  console.log('[AUTOBIO] Started every', interval/1000+'s');
}
function stopAutobio(){ if(autobioTimer){ clearInterval(autobioTimer); autobioTimer=null; } }
module.exports.initAutobio = (conn) => { if(getSet('autobio')==='on') startAutobio(conn); };

// ===== .settings =====
cmd({ pattern: 'settings', alias: ['setting','set'], desc: 'Show all settings', category: 'owner' }, async ({ reply }) => {
  reply(`⚙️ *POUNDZ-XMD SETTINGS*\n\n🤖 Bot Name: ${config.BOT_NAME}\n👑 Owner: ${config.OWNER_NAME}\n⌨️ Prefix: ${getSet('prefix','.')}\n🌐 Mode: ${getSet('mode','public')}\n👀 AutoView: ${getSet('autoView','off')}\n✅ AutoRead: ${getSet('autoRead','off')}\n🔗 AntiLink: ${getSet('antilink','off')}\n👋 Welcome: ${getSet('welcome','on')}\n👋 Goodbye: ${getSet('goodbye','on')}\n📝 Autobio: ${getSet('autobio','off')}\n📝 Bio: ${getSet('bio','Not set')}\n\n*CHANGE:*\n.setbotname POUNDZ V2\n.setownername Dev Poundz\n.setprefix !\n.setmode public\n.setautobio on\n.setbio Hello`);
});

// ===== 50 SET COMMANDS =====
cmd({ pattern: 'setbotname', desc: 'Change bot name', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); if(!text) return reply('Usage: .setbotname POUNDZ V2'); config.BOT_NAME=text; saveSet('botName',text); reply(`✅ Bot name: *${text}*`); });
cmd({ pattern: 'setownername', desc: 'Change owner name', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); if(!text) return reply('Usage: .setownername Dev Poundz'); config.OWNER_NAME=text; saveSet('ownerName',text); reply(`✅ Owner: *${text}*`); });
cmd({ pattern: 'setprefix', desc: 'Change prefix', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); if(!text) return reply('Usage: .setprefix !'); config.PREFIX=text.trim(); saveSet('prefix',text.trim()); reply(`✅ Prefix: *${text.trim()}*`); });
cmd({ pattern: 'setmode', desc: 'Change mode', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); const m=text.toLowerCase(); if(!['public','private','group','inbox'].includes(m)) return reply('Use: .setmode public/private/group/inbox'); saveSet('mode',m); reply(`✅ Mode: *${m}*`); });
cmd({ pattern: 'public', desc: 'Public mode', category: 'owner' }, async ({ reply, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('mode','public'); reply('✅ PUBLIC'); });
cmd({ pattern: 'private', desc: 'Private mode', category: 'owner' }, async ({ reply, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('mode','private'); reply('✅ PRIVATE'); });
cmd({ pattern: 'setownernumber', alias: ['setnumber'], desc: 'Change owner number', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); const n=text.replace(/[^0-9]/g,''); config.OWNER_NUMBERS=[n]; saveSet('ownerNumber',n); reply(`✅ Owner number: +${n}`); });
cmd({ pattern: 'setautoview', alias: ['autoview'], desc: 'Auto view on/off', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('autoView', text.toLowerCase()==='on'?'on':'off'); reply(`✅ AutoView: ${text}`); });
cmd({ pattern: 'setautoread', alias: ['autoread'], desc: 'Auto read', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('autoRead', text.toLowerCase()==='on'?'on':'off'); reply(`✅ AutoRead: ${text}`); });
cmd({ pattern: 'setautoreact', alias: ['autoreact'], desc: 'Auto react', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('autoReact', text.toLowerCase()==='on'?'on':'off'); reply(`✅ AutoReact: ${text}`); });
cmd({ pattern: 'setautotype', alias: ['autotype'], desc: 'Auto typing', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('autoTyping', text.toLowerCase()==='on'?'on':'off'); reply(`✅ AutoTyping: ${text}`); });
cmd({ pattern: 'setautorecording', desc: 'Auto recording', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('autoRecording', text.toLowerCase()==='on'?'on':'off'); reply(`✅ AutoRecording: ${text}`); });
cmd({ pattern: 'setantilink', alias: ['antilink'], desc: 'Antilink', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('antilink', text.toLowerCase()==='on'?'on':'off'); reply(`✅ AntiLink: ${text}`); });
cmd({ pattern: 'antilinkon', desc: 'Antilink on', category: 'owner' }, async ({ reply, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('antilink','on'); reply('✅ AntiLink ON'); });
cmd({ pattern: 'antilinkoff', desc: 'Antilink off', category: 'owner' }, async ({ reply, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('antilink','off'); reply('✅ AntiLink OFF'); });
cmd({ pattern: 'setantibadword', desc: 'Anti badword', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('antibadword', text.toLowerCase()==='on'?'on':'off'); reply(`✅ AntiBadword: ${text}`); });
cmd({ pattern: 'setanticall', desc: 'Anti call', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('anticall', text.toLowerCase()==='on'?'on':'off'); reply(`✅ AntiCall: ${text}`); });
cmd({ pattern: 'setwelcome', desc: 'Welcome on/off', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('welcome', text.toLowerCase()==='on'?'on':'off'); reply(`✅ Welcome: ${text}`); });
cmd({ pattern: 'setgoodbye', desc: 'Goodbye on/off', category: 'owner' }, async ({ reply, text, sender }) => { if(!isOwner(sender)) return reply('❌ Owner only'); saveSet('goodbye', text.toLowerCase()==='on'?'on':'off'); reply(`✅ Goodbye: ${text}`); });
cmd({ pattern: 'setwelcomemsg', desc: 'Welco
