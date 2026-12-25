const { cmd } = require('../lib/registry');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const FUN_REACTS = { hack: '💀', roast: '🔥', joke: '😂', meme: '😂', truth: '🤔', dare: '😈', ship: '❤️', rate: '⭐', simp: '🥺', gay: '🌈', stupid: '🤡', smart: '🧠', kill: '🔪', slap: '👋', hug: '🤗', kiss: '😘', dance: '💃', cry: '😭', laugh: '😂', angry: '😡', love: '❤️', hate: '💔', marry: '💍', divorce: '💔', coinflip: '🪙', dice: '🎲', slot: '🎰', rps: '✂️', quiz: '🧠', riddle: '🧩', pick: '🎯', choose: '🎯', eightball: '🎱', fortune: '🔮', horoscope: '⭐', zodiac: '♈', iq: '🧠', ppsize: '🍆', beautiful: '😍', ugly: '🤮', rich: '💰', poor: '😢', drunk: '🍺', sleepy: '😴', hungry: '🍔', bored: '🥱', lucky: '🍀', unlucky: '💀', brave: '🦁', coward: '🐔', king: '👑', queen: '👸', clown: '🤡', devil: '😈', angel: '😇', ghost: '👻', vampire: '🧛', zombie: '🧟', robot: '🤖', alien: '👽', superhero: '🦸', villain: '🦹', scare: '😱', ghoststory: '👻', voodoo: '🧙', uncurse: '✨', curse: '😈', ex: '💔', crush: '❤️', pickup: '😍', rizz: '😍', compliment: '💐', insult: '🤡', troll: '🧌', fakeid: '🪪', fakecall: '📞', fakechat: '💬', bomb: '💣', virus: '🦠', jail: '🚔', wanted: '🚨', caught: '📸', secret: '🤫' };
function fcmd(opts, fn) {
  return cmd(opts, async (ctx) => {
    try { await ctx.conn.sendMessage(ctx.from, { react: { text: FUN_REACTS[(ctx.name || opts.pattern).toLowerCase()] || '🎮', key: ctx.mek.key } }).catch(() => {}); } catch {}
    try { await fn(ctx); } catch (e) { console.log('[POUNDZ] fun failed:', e.message); try { await ctx.reply('❌ Failed' + FOOT); } catch {} }
  });
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// ✅ FIXED getTarget - returns { name, jid } - mention only if real JID, else no fake JID
const getTarget = (ctx) => {
  const ctxInfo = ctx.mek?.message?.extendedTextMessage?.contextInfo;
  if (ctxInfo?.mentionedJid?.length) return { name: ctxInfo.mentionedJid[0].split('@')[0], jid: ctxInfo.mentionedJid[0] };
  if (ctxInfo?.participant) return { name: ctxInfo.participant.split('@')[0], jid: ctxInfo.participant };
  if (ctx.text) { const n = ctx.text.replace(/[^0-9]/g, ''); if (n) return { name: n, jid: n + '@s.whatsapp.net' }; return { name: ctx.text.trim(), jid: null }; }
  return { name: ctx.pushName || 'You', jid: null };
};

// 💀 FAKE HACK V3 - SCARY - SEND EACH AFTER EACH - NOT EDITED - PRANK ONLY
fcmd({ pattern: 'hack', desc: 'Fake hack prank - SCARY V3', category: 'fun' }, async ({ conn, from, mek, reply, text }) => {
  const { name: victim, jid: victimJid } = getTarget({ mek, text, pushName: 'Victim' });
  const v = `@${victim}`;
  const mentions = victimJid ? [victimJid] : [];
  const steps = [
    `💀 *HACKING INITIATED...* 💀\n\n🎯 Target: ${v}\n⚠️ DO NOT CLOSE WHATSAPP\n⚠️ DO NOT TURN OFF PHONE\n\nIf you close, your phone will LOCK forever...`,
    `📡 Connecting to dark server... [▓░░░░] 10%\n📍 Tracing IP: 197.***.***.***`,
    `🔓 Bypassing WhatsApp encryption...\n❌ FAILED... Retrying...\n✅ BYPASSED!`,
    `🔑 Cracking password...\nTrying: 1234 ❌\nTrying: ${victim}123 ❌\nTrying: iloveyou ✅ FOUND!`,
    `💻 Injecting virus payload...\n[▓▓▓▓▓▓▓▓▓▓] 100%\n✅ VIRUS INSTALLED`,
    `📸 *FRONT CAMERA ACTIVATED*\n\nI can see you 👀\nYou are looking at your phone right now...\nSmile 😈📷 *CLICK*`,
    `🎤 *MICROPHONE ACTIVATED*\n\nI can hear you breathing...\nWho is next to you? 👀\nSay hi to Poundz...`,
    `📍 *LIVE LOCATION TRACKED*\n\nYou are in Harare 📍\nStreet: *** *** ***\nMoving? I see you moving...`,
    `📱 *SCREEN RECORDED*\n\nI recorded your screen for 10 seconds...\nYou just opened WhatsApp... I saw it 😳`,
    `🔋 *BATTERY HACKED*\n\nBattery: 12% → Draining...\n11%... 10%... 9%...\nCharge it or phone DIES 💀`,
    `📂 *GALLERY DOWNLOADED*\n\n1,247 photos stolen...\nIncluding 37 DELETED photos 😱\nShould I post them? 👀`,
    `💬 *WHATSAPP CHATS READ*\n\n342 chats...\nTop chat: Your CRUSH 💘\nLast message: "Hey babe, I miss you 😍"`,
    `📞 *CALL HISTORY LEAKED*\n\nCalled EX 47 times last night 💀\nLongest call: 2h 34m at 2:47 AM 👀`,
    `💰 *BANK ACCOUNT ACCESSED*\n\nEcoCash balance: $0.37 😭😭\nLast transaction: $2 airtime...\nPOOR! Should I send you $1? 😂`,
    `🔍 *SEARCH HISTORY FOUND*\n\n1. "how to hide from Poundz"\n2. "how to delete chats permanently"\n3. "does my crush like me"\n4. "how to make money fast"\n😂😂😂 CAUGHT!`,
    `🎵 *MUSIC HISTORY*\n\nLast song: Cardican - Faded 🔥\nPlayed 89 times on repeat...\nYou are obsessed 😍`,
    `📸 *LAST SCREENSHOT FOUND*\n\nScreenshot of your crush's profile...\nTaken at 3:12 AM...\nYou were stalking 👀`,
    `👥 *CONTACTS STOLEN*\n\n1,024 contacts...\n"Mum ❤️" - Should I text her?\n"Ex 💔" - Should I text him/her?\n😈😈😈`,
    `⚠️ *WARNING: DELETING DATA...*\n\nDeleting Photos... 10%...\nDeleting Videos... 30%...\nDeleting Chats... 50%...\nSTOP ME IF YOU CAN 😈`,
    `🗑️ *DELETING SYSTEM32...*\n\nSystem files: 78% deleted...\nPhone will SHUT DOWN in 10 seconds...\n10... 9... 8...`,
    `📵 *LOCKING PHONE...*\n\nPhone LOCKED 🔒\nPassword changed to: POUNDZ123\nYou will NEVER open it again...\n...unless you beg 😂`,
    `📤 *SENDING YOUR PHOTOS TO GROUP...*\n\nUploading to POUNDZ GROUP...\nPhoto 1/1247 sent...\nPhoto 2/1247 sent...\nEveryone will see 👀👀👀`,
    `🚨 *CALLING POLICE...*\n\nCalling: 999...\nReason: ${v} is too ugly? 😂\nJust kidding, police not called...`,
    `💣 *VIRUS COUNTDOWN*\n\nYour phone will EXPLODE in:\n5... 💥\n4... 💥\n3... 💥\n2... 💥\n1... 💥`,
    `💥💥💥 *BOOM!* 💥💥💥\n\n...did it explode? 😂\nCheck your phone... still alive?`,
    `😂😂😂 *JUST KIDDING BRO!* 😂😂😂\n\nNothing was hacked!\nNo photos stolen!\nNo bank touched!\nNo phone locked!\nYour phone is 100% SAFE ✅`,
    `💀 *HACK COMPLETE - PRANK!* 💀\n\n${v} you got HACKED by POUNDZ-MD 😂\n\nDid you panic? Be honest 👀\n\nType .hack @friend to prank them too!`,
    `🦋 POUNDZ-MD - King of Pranks 👑\nNo real hacking. Just fun. Stay safe ❤️${FOOT}`,
  ];
  const t = (text || '').toLowerCase();
  const delay = t.includes('fast') ? 350 : t.includes('slow') ? 1200 : 700;
  for (let i = 0; i < steps.length; i++) {
    if (i > 0) await sleep(delay);
    try { await conn.sendMessage(from, { text: steps[i], mentions }, { quoted: i === 0 ? mek : undefined }); }
    catch { await conn.sendMessage(from, { text: steps[i], mentions }); }
  }
});

const ROASTS = ['You are so poor, your shadow left you for a richer person 😭', 'Your face is like WiFi - everyone is trying to disconnect 😂', 'You are proof that evolution can go backwards 🤡', 'Your brain is like a browser with 100 tabs open and none working 💀', 'You are so ugly, when you look in mirror, mirror says "no" 🪞', 'Your IQ is lower than your shoe size 👟', 'You talk too much, even Siri ignores you 🤖', 'You are like a cloud - when you disappear, day becomes beautiful ☀️'];
const JOKES = ['Why did chicken cross road? To see POUNDZ MD 😂', 'What do you call a fish without eyes? A fsh 🐟', 'Why is Zimbabwe so hot? Because Poundz is here 🔥', 'Knock knock... Who is there? Poundz. Poundz who? Poundz-MD fastest in Zim! 😤'];
const TRUTHS = ['Who is your crush? 👀', 'Have you ever stalked your ex? 😂', 'What is your biggest secret? 🤫', 'Have you ever lied to your parents? 😈'];
const DARES = ['Send "I love you" to your crush 😍', 'Change your profile pic to a clown 🤡', 'Text your ex "I miss you" 💀', 'Sing in voice note and send here 🎤'];
const FORTUNES = ['You will become rich in 2026 💰', 'Your crush will reply today ❤️', 'Poundz will make you famous 🔥', 'You will eat sadza 7 times this week 🍲'];
fcmd({ pattern: 'roast', desc: 'Roast someone', category: 'fun' }, async ({ reply }) => reply(`🔥 *ROAST:* ${pick(ROASTS)}${FOOT}`));
fcmd({ pattern: 'joke', desc: 'Funny joke', category: 'fun' }, async ({ reply }) => reply(`😂 ${pick(JOKES)}${FOOT}`));
fcmd({ pattern: 'meme', desc: 'Meme', category: 'fun' }, async ({ reply }) => reply(`😂 *MEME:* ${pick(JOKES)}\n\nTag a friend who needs this 😂${FOOT}`));
fcmd({ pattern: 'truth', desc: 'Truth question', category: 'fun' }, async ({ reply }) => reply(`🤔 *TRUTH:* ${pick(TRUTHS)}${FOOT}`));
fcmd({ pattern: 'dare', desc: 'Dare challenge', category: 'fun' }, async ({ reply }) => reply(`😈 *DARE:* ${pick(DARES)}${FOOT}`));
fcmd({ pattern: 'fortune', desc: 'Fortune teller', category: 'fun' }, async ({ reply }) => reply(`🔮 *FORTUNE:* ${pick(FORTUNES)}${FOOT}`));
fcmd({ pattern: 'eightball', alias: ['8ball'], desc: 'Magic 8ball', category: 'fun' }, async ({ reply, text }) => reply(`🎱 *${text || 'Question'}*\n\nAnswer: ${pick(['Yes ✅', 'No ❌', 'Maybe 🤔', 'Definitely 🔥', 'Ask Poundz 😂', 'Never 💀'])}${FOOT}`));
fcmd({ pattern: 'coinflip', alias: ['coin', 'flip'], desc: 'Coin flip', category: 'fun' }, async ({ reply }) => reply(`🪙 *Coin:* ${pick(['Heads 👑', 'Tails 🦅'])}${FOOT}`));
fcmd({ pattern: 'dice', desc: 'Roll dice', category: 'fun' }, async ({ reply }) => reply(`🎲 *Dice:* ${Math.floor(Math.random() * 6) + 1}${FOOT}`));
fcmd({ pattern: 'slot', desc: 'Slot machine', category: 'fun' }, async ({ reply }) => { const s = ['🍒', '🍋', '🍇', '💎', '🔥', '🦋']; const r = [pick(s), pick(s), pick(s)]; reply(`🎰 *SLOT:* ${r.join(' | ')}\n${r[0] === r[1] && r[1] === r[2] ? '🎉 JACKPOT! You won!' : '😢 Try again!'}${FOOT}`); });
// ✅ FIXED rps - was "Bot wins? Play again!" even when you won
fcmd({ pattern: 'rps', desc: 'Rock paper scissors', category: 'fun' }, async ({ reply, text }) => { const you = (text || '').toLowerCase().trim(); const bot = pick(['rock', 'paper', 'scissors']); if (!['rock', 'paper', 'scissors'].includes(you)) return reply(`✂️ Usage: .rps rock / paper / scissors${FOOT}`); const win = (you === 'rock' && bot === 'scissors') || (you === 'paper' && bot === 'rock') || (you === 'scissors' && bot === 'paper'); reply(`✂️ *You:* ${you} | *Bot:* ${bot}\n${you === bot ? 'Draw 🤝' : win ? '🎉 YOU WIN!' : '💀 Bot wins!'}${FOOT}`); });
fcmd({ pattern: 'ship', desc: 'Ship 2 people', category: 'fun' }, async ({ reply, text }) => { const p = (text || '').split(' ').filter(Boolean); reply(`❤️ *SHIP:* ${p[0] || 'You'} + ${p[1] || 'Crush'} = ${Math.floor(Math.random() * 101)}% match! ${Math.random() > 0.5 ? '💍 MARRY NOW!' : '💔 Just friends'}${FOOT}`); });
fcmd({ pattern: 'rate', desc: 'Rate someone', category: 'fun' }, async ({ reply, text }) => reply(`⭐ *Rate ${text || 'You'}:* ${Math.floor(Math.random() * 11)}/10 ${pick(['😍 Gorgeous!', '😂 Mid', '💀 Zero', '🔥 Fire!'])}${FOOT}`));
fcmd({ pattern: 'iq', desc: 'Fake IQ test', category: 'fun' }, async ({ reply, text }) => reply(`🧠 *IQ of ${text || 'You'}:* ${Math.floor(Math.random() * 150) + 20}\n${pick(['Genius! 🧠', 'Normal 🙂', 'Go back to school 😂'])}${FOOT}`));
// ✅ FIXED: .pp → .ppsize - .pp lives ONLY in owner.js (profile pic)
fcmd({ pattern: 'ppsize', alias: ['pps'], desc: 'PP size prank', category: 'fun' }, async ({ reply, text }) => reply(`🍆 *PP size of ${text || 'You'}:* ${Math.floor(Math.random() * 20) + 1}cm ${pick(['😂 Tiny!', '🔥 Huge!', '💀 Invisible'])}${FOOT}`));
fcmd({ pattern: 'quiz', desc: 'Quiz question', category: 'fun' }, async ({ reply }) => reply(`🧠 *QUIZ:* What is capital of Zimbabwe?\nA) Harare B) Bulawayo C) Mutare\nReply answer!${FOOT}`));
fcmd({ pattern: 'riddle', desc: 'Riddle', category: 'fun' }, async ({ reply }) => reply(`🧩 *RIDDLE:* What has keys but can't open locks?\nAnswer: Piano 🎹${FOOT}`));
// ✅ FIXED pick - was picking '' when no text
fcmd({ pattern: 'pick', alias: ['choose'], desc: 'Pick one', category: 'fun' }, async ({ reply, text }) => { const o = (text || '').split(/,|\|/).map(s => s.trim()).filter(Boolean); if (!o.length) return reply(`Usage: .pick pizza, sadza, burger${FOOT}`); reply(`🎯 *I pick:* ${pick(o)}${FOOT}`); });
fcmd({ pattern: 'horoscope', desc: 'Horoscope', category: 'fun' }, async ({ reply, text }) => reply(`⭐ *Horoscope ${text || 'Aries'}:* Today is your lucky day! Money coming 💰 Love coming ❤️${FOOT}`));
fcmd({ pattern: 'zodiac', desc: 'Zodiac', category: 'fun' }, async ({ reply, text }) => reply(`♈ *Zodiac:* ${text || 'Leo'} - You are brave, funny, and loved by Poundz 🔥${FOOT}`));
const extraFun = [
  ['simp', (t) => `🥺 *${t || 'You'} is a certified SIMP!* Simp level: ${Math.floor(Math.random() * 101)}%`],
  ['gay', (t) => `🌈 *${t || 'You'} is ${Math.floor(Math.random() * 101)}% gay* 😂 Prank only!`],
  ['stupid', (t) => `🤡 *${t || 'You'} stupid level:* ${Math.floor(Math.random() * 101)}%`],
  ['smart', (t) => `🧠 *${t || 'You'} smart level:* ${Math.floor(Math.random() * 101)}%`],
  ['kill', (t) => `🔪 *${t || 'You'} got killed by Poundz!* 💀 RIP`],
  ['slap', (t) => `👋 *SLAP!* ${t || 'You'} got slapped! Ouch!`],
  ['hug', (t) => `🤗 *HUG!* ${t || 'You'} got a warm hug!`],
  ['kiss', (t) => `😘 *KISS!* ${t || 'You'} got kissed!`],
  ['dance', (t) => `💃 *${t || 'You'} is dancing!* 🕺💃`],
  ['cry', (t) => `😭 *${t || 'You'} is crying...* Poundz hugs you 🤗`],
  ['laugh', (t) => `😂 *${t || 'You'} is laughing!* HAHAHA`],
  ['angry', (t) => `😡 *${t || 'You'} is angry!* Calm down bro 😤`],
  ['love', (t) => `❤️ *${t || 'You'} is in love!* With who? 👀`],
  ['hate', (t) => `💔 *${t || 'You'} hates someone...* Who? 👀`],
  ['marry', (t) => `💍 *${t || 'You'} got married!* Congratulations! 🎉`],
  ['divorce', (t) => `💔 *${t || 'You'} got divorced!* Sad...`],
  ['beautiful', (t) => `😍 *${t || 'You'} is ${Math.floor(Math.random() * 101)}% beautiful!*`],
  ['ugly', (t) => `🤮 *${t || 'You'} is ${Math.floor(Math.random() * 101)}% ugly!* Prank!`],
  ['rich', (t) => `💰 *${t || 'You'} will be rich!* ${Math.floor(Math.random() * 100000)} USD coming!`],
  ['poor', (t) => `😢 *${t || 'You'} is poor!* But Poundz loves you ❤️`],
  ['drunk', (t) => `🍺 *${t || 'You'} is drunk!* Go sleep 😴`],
  ['sleepy', (t) => `😴 *${t || 'You'} is sleepy!* Go to bed!`],
  ['hungry', (t) => `🍔 *${t || 'You'} is hungry!* Eat sadza! 🍲`],
  ['bored', (t) => `🥱 *${t || 'You'} is bored!* Play .hack 😂`],
  ['lucky', (t) => `🍀 *${t || 'You'} lucky level:* ${Math.floor(Math.random() * 101)}%`],
  ['unlucky', (t) => `💀 *${t || 'You'} unlucky level:* ${Math.floor(Math.random() * 101)}%`],
  ['brave', (t) => `🦁 *${t || 'You'} is brave like a lion!*`],
  ['coward', (t) => `🐔 *${t || 'You'} is a coward!* Chicken!`],
  ['king', (t) => `👑 *${t || 'You'} is KING!* Long live!`],
  ['queen', (t) => `👸 *${t || 'You'} is QUEEN!* Slay!`],
  ['clown', (t) => `🤡 *${t || 'You'} is a clown!* Honk honk!`],
  ['devil', (t) => `😈 *${t || 'You'} is devil!* Scary!`],
  ['angel', (t) => `😇 *${t || 'You'} is angel!* Pure!`],
  ['ghost', (t) => `👻 *${t || 'You'} is ghost!* Boo!`],
  ['vampire', (t) => `🧛 *${t || 'You'} is vampire!* I vant to suck your blood!`],
  ['zombie', (t) => `🧟 *${t || 'You'} is zombie!* Brains!`],
  ['robot', (t) => `🤖 *${t || 'You'} is robot!* Beep boop!`],
  ['alien', (t) => `👽 *${t || 'You'} is alien!* Take me to your leader!`],
  ['superhero', (t) => `🦸 *${t || 'You'} is superhero!* Save Zim!`],
  ['villain', (t) => `🦹 *${t || 'You'} is villain!* Mwahaha!`],
];
for (const [pattern, fn] of extraFun) {
  fcmd({ pattern, desc: `Fun ${pattern}`, category: 'fun' }, async ({ reply, text }) => reply(`${fn(text)}${FOOT}`));
}
fcmd({ pattern: 'scare', desc: 'Scare someone', category: 'fun' }, async ({ reply, text }) => reply(`😱 *BOO!* ${text || 'You'} got SCARED!\n\nDid you jump? 😂\nYour heart: 💓💓💓 180 BPM!${FOOT}`));
fcmd({ pattern: 'ghoststory', alias: ['horror'], desc: 'Scary ghost story', category: 'fun' }, async ({ reply }) => reply(`👻 *GHOST STORY...*\n\nLast night in Harare, a girl heard knocking at 3 AM...\nKnock... Knock... Knock...\nShe opened the door...\nNO ONE WAS THERE...\nBut her phone typed alone:\n"POUNDZ IS WATCHING YOU" 💀\n\n...and then her phone died at 3% 😱${FOOT}`));
fcmd({ pattern: 'voodoo', desc: 'Voodoo curse prank', category: 'fun' }, async ({ reply, text }) => reply(`🧙‍♂️ *VOODOO CURSE ON ${text || 'You'}!*\n\n🕯️ Candle lit...\n💀 Doll stabbed...\nYou will now:\n- Sneeze 10x today 🤧\n- Lose your charger 🔌\n- Crush will ignore you for 1 hour 😭\n\nTo break curse: Type .uncurse${FOOT}`));
fcmd({ pattern: 'uncurse', desc: 'Break curse', category: 'fun' }, async ({ reply, text }) => reply(`✨ *CURSE BROKEN!* ✨\n\n${text || 'You'} is free!\nNo more sneezing, charger found, crush will reply ❤️${FOOT}`));
fcmd({ pattern: 'curse', desc: 'Curse someone', category: 'fun' }, async ({ reply, text }) => reply(`😈 *${text || 'You'} IS CURSED!*\n\nFor 24 hours:\n- Your WiFi will be slow 🐢\n- Your phone will hang 📱\n- Your food will be cold 🍲\n\nOnly Poundz can save you 😂${FOOT}`));
fcmd({ pattern: 'ex', desc: 'Ex prank', category: 'fun' }, async ({ reply, text }) => reply(`💔 *EX ALERT!*\n\n${text || 'You'}'s ex just viewed your status 👀\nEx texted: "Hey, I miss you..."\n\nWhat will you do?\nA) Block 💀 B) Reply 😍 C) Cry 😭${FOOT}`));
fcmd({ pattern: 'crush', desc: 'Crush reveal prank', category: 'fun' }, async ({ reply, text }) => { const names = ['Poundz', 'Your best friend', 'Your teacher', 'Your ex', 'A celebrity', 'Someone in this group 👀']; reply(`❤️ *CRUSH REVEAL!*\n\n${text || 'You'}'s crush is: *${names[Math.floor(Math.random() * names.length)]}*\n\nShhh... don't tell anyone 🤫${FOOT}`); });
fcmd({ pattern: 'pickup', alias: ['rizz'], desc: 'Pickup line / rizz', category: 'fun' }, async ({ reply, text }) => { const lines = ['Are you WiFi? Because I am feeling the connection 📶❤️', 'Are you from Harare? Because you are hot like Zim sun ☀️😍', 'Do you have a map? I keep getting lost in your eyes 🗺️👀', 'Are you sadza? Because I want you every day 🍲❤️', 'You must be Poundz-MD, because you are the fastest to my heart ⚡❤️', 'Is your name Google? Because you have everything I am searching for 🔍❤️']; reply(`😍 *PICKUP LINE for ${text || 'your crush'}:*\n\n"${lines[Math.floor(Math.random() * lines.length)]}"${FOOT}`); });
fcmd({ pattern: 'compliment', desc: 'Compliment someone', category: 'fun' }, async ({ reply, text }) => { const c = ['You are beautiful like Victoria Falls 😍', 'Your smile can light up Harare ☀️', 'You are smarter than Poundz AI 🧠', 'You are the best person in this group 👑', 'Your vibe is 🔥🔥🔥']; reply(`💐 *COMPLIMENT for ${text || 'You'}:*\n\n${c[Math.floor(Math.random() * c.length)]}${FOOT}`); });
fcmd({ pattern: 'insult', desc: 'Funny insult', category: 'fun' }, async ({ reply, text }) => { const ins = ['Your phone is smarter than you 📱😂', 'You are like expired sadza - no one wants you 🍲💀', 'If laziness was a job, you would be CEO 😴', 'Your jokes are drier than Kalahari desert 🏜️']; reply(`🤡 *INSULT for ${text || 'You'}:*\n\n${ins[Math.floor(Math.random() * ins.length)]}\n\nJust prank bro, love you ❤️${FOOT}`); });
fcmd({ pattern: 'troll', desc: 'Troll someone', category: 'fun' }, async ({ reply, text }) => reply(`🧌 *TROLLED!*\n\n${text || 'You'} just got TROLLED by Poundz!\n\nYou thought this was real? 😂\nL + ratio + you fell for it 💀${FOOT}`));
fcmd({ pattern: 'fakeid', desc: 'Fake ID card prank', category: 'fun' }, async ({ reply, text }) => reply(`🪪 *FAKE ID - ${text || 'You'}*\n\nName: ${text || 'Poundz Fan'}\nAge: 99 years old 👴\nCountry: Zimbabwe 🇿🇼\nJob: Professional Sleeper 😴\nStatus: Wanted by Crush ❤️\n\nID: ZW-POUNDZ-123456${FOOT}`));
fcmd({ pattern: 'fakecall', desc: 'Fake incoming call prank', category: 'fun' }, async ({ reply, text }) => reply(`📞 *INCOMING CALL...*\n\nCaller: ${text || 'Your Crush'} ❤️\n\nRing... Ring... Ring...\n\nPick up! Or they will think you are ignoring them 😱${FOOT}`));
fcmd({ pattern: 'fakechat', desc: 'Fake chat prank', category: 'fun' }, async ({ reply, text }) => reply(`💬 *FAKE CHAT - ${text || 'Crush'}:*\n\nCrush: Hey... 😍\nYou: Hi... 🥺\nCrush: I like you...\nYou: Really?? 😱\nCrush: Yes, will you be mine? ❤️\n\n...then you woke up. It was a dream 😭${FOOT}`));
fcmd({ pattern: 'bomb', desc: 'Fake bomb prank', category: 'fun' }, async ({ reply, text }) => reply(`💣 *BOMB PLANTED ON ${text || 'You'}'s PHONE!*\n\nExplodes in:\n5... 4... 3... 2... 1...\n\n💥 BOOM! 💥\n\nJust kidding! Your phone is safe 😂\nIt was a water bomb 💦${FOOT}`));
fcmd({ pattern: 'virus', desc: 'Fake virus prank', category: 'fun' }, async ({ reply, text }) => reply(`🦠 *VIRUS DETECTED ON ${text || 'You'}!*\n\n⚠️ 99 viruses found!\n⚠️ Phone infected!\n⚠️ Delete all photos? [YES]\n\n...just kidding 😂\nYour phone is clean ✅\nPoundz Antivirus protected you 🛡️${FOOT}`));
fcmd({ pattern: 'jail', desc: 'Send to jail prank', category: 'fun' }, async ({ reply, text }) => reply(`🚔 *${text || 'You'} ARRESTED!*\n\nCrime: Stealing hearts ❤️\nSentence: 99 years in Poundz Prison\nCellmate: Your ex 💀\n\nBail: 1 kiss 😘${FOOT}`));
fcmd({ pattern: 'wanted', desc: 'Wanted poster prank', category: 'fun' }, async ({ reply, text }) => reply(`🚨 *WANTED!* 🚨\n\nName: ${text || 'You'}\nReward: $1,000,000 💰\nCrime: Being too fine 😍\nLast seen: In this group 👀\n\nIf you see them, call Poundz 📞${FOOT}`));
fcmd({ pattern: 'caught', desc: 'Caught prank', category: 'fun' }, async ({ reply, text }) => reply(`📸 *CAUGHT!*\n\n${text || 'You'} was caught...\n\nStalking your crush's profile at 3 AM 👀\nScreenshot taken! Evidence saved! 😂${FOOT}`));
fcmd({ pattern: 'secret', desc: 'Secret prank', category: 'fun' }, async ({ reply, text }) => reply(`🤫 *SECRET!*\n\n${text || 'You'} has a secret...\n\nThey like someone in this group 👀\nInitial: ${((text || 'P').trim()[0] || 'P').toUpperCase()}...\n\nDon't tell anyone! 🤫${FOOT}`));
console.log('[POUNDZ] plugins/fun.js loaded - HACK SEND EACH AFTER EACH - NOT EDITED - 90+ FUN - FIXED pp/rps/pick/hack-tag');
