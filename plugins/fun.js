const { cmd } = require('../lib/registry');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const FUN_REACTS = { hack: '💀', roast: '🔥', joke: '😂', meme: '😂', truth: '🤔', dare: '😈', ship: '❤️', rate: '⭐', simp: '🥺', gay: '🌈', stupid: '🤡', smart: '🧠', kill: '🔪', slap: '👋', hug: '🤗', kiss: '😘', dance: '💃', cry: '😭', laugh: '😂', angry: '😡', love: '❤️', hate: '💔', marry: '💍', divorce: '💔', coinflip: '🪙', dice: '🎲', slot: '🎰', rps: '✂️', quiz: '🧠', riddle: '🧩', pick: '🎯', choose: '🎯', eightball: '🎱', fortune: '🔮', horoscope: '⭐', zodiac: '♈', iq: '🧠', ppsize: '🍆', pps: '🍆', beautiful: '😍', ugly: '🤮', rich: '💰', poor: '😢', drunk: '🍺', sleepy: '😴', hungry: '🍔', bored: '🥱', lucky: '🍀', unlucky: '💀', brave: '🦁', coward: '🐔', king: '👑', queen: '👸', clown: '🤡', devil: '😈', angel: '😇', ghost: '👻', vampire: '🧛', zombie: '🧟', robot: '🤖', alien: '👽', superhero: '🦸', villain: '🦹', scare: '😱', ghoststory: '👻', voodoo: '🧙', uncurse: '✨', curse: '😈', ex: '💔', crush: '❤️', pickup: '😍', rizz: '😍', compliment: '💐', insult: '🤡', troll: '🧌', fakeid: '🪪', fakecall: '📞', fakechat: '💬', bomb: '💣', virus: '🦠', jail: '🚔', wanted: '🚨', caught: '📸', secret: '🤫' };
function fcmd(opts, fn) {
  return cmd(opts, async (ctx) => {
    try { await ctx.conn.sendMessage(ctx.from, { react: { text: FUN_REACTS[(ctx.name || opts.pattern).toLowerCase()] || '🎮', key: ctx.mek.key } }).catch(() => {}); } catch {}
    try { await fn(ctx); } catch (e) { console.log('[POUNDZ] fun failed:', e.message); try { await ctx.reply(detailsBox('❌ FAILED', [`❌ Failed`, `❌ Error: ${e.message}`])); } catch {} }
  });
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// ✅ FIXED - Strip fast/slow before making victim
const getTarget = (ctx) => {
  const ctxInfo = ctx.mek?.message?.extendedTextMessage?.contextInfo;
  const cleanText = (ctx.text || '').replace(/\b(fast|slow)\b/gi, '').trim();
  if (ctxInfo?.mentionedJid?.length) return { name: ctxInfo.mentionedJid[0].split('@')[0], jid: ctxInfo.mentionedJid[0] };
  if (ctxInfo?.participant) return { name: ctxInfo.participant.split('@')[0], jid: ctxInfo.participant };
  if (cleanText) { const n = cleanText.replace(/[^0-9]/g, ''); if (n) return { name: n, jid: n + '@s.whatsapp.net' }; return { name: cleanText, jid: null }; }
  return { name: ctx.pushName || 'You', jid: null };
};
fcmd({ pattern: 'hack', desc: 'Fake hack prank - SCARY V3', category: 'fun' }, async ({ conn, from, mek, reply, text }) => {
  const { name: victim, jid: victimJid } = getTarget({ mek, text, pushName: 'Victim' });
  const v = `@${victim}`;
  const mentions = victimJid ? [victimJid] : [];
  const steps = [
    detailsBox('💀 HACKING INITIATED', [`🎯 Target: ${v}`, `⚠️ DO NOT CLOSE WHATSAPP`, `⚠️ DO NOT TURN OFF PHONE`, `❌ If you close, your phone will LOCK forever...`]),
    `📡 Connecting to dark server... [▓░░░░] 10%\n📍 Tracing IP: 197.***.***.***${FOOT}`,
    `🔓 Bypassing WhatsApp encryption...\n❌ FAILED... Retrying...\n✅ BYPASSED!${FOOT}`,
    `🔑 Cracking password...\nTrying: 1234 ❌\nTrying: ${victim}123 ❌\nTrying: iloveyou ✅ FOUND!${FOOT}`,
    `💻 Injecting virus payload...\n[▓▓▓▓▓▓▓▓▓▓] 100%\n✅ VIRUS INSTALLED${FOOT}`,
    `📸 *FRONT CAMERA ACTIVATED*\n\nI can see you 👀\nYou are looking at your phone right now...\nSmile 😈📷 *CLICK*${FOOT}`,
    `🎤 *MICROPHONE ACTIVATED*\n\nI can hear you breathing...\nWho is next to you? 👀\nSay hi to Poundz...${FOOT}`,
    `📍 *LIVE LOCATION TRACKED*\n\nYou are in Harare 📍\nStreet: *** *** ***\nMoving? I see you moving...${FOOT}`,
    `📱 *SCREEN RECORDED*\n\nI recorded your screen for 10 seconds...\nYou just opened WhatsApp... I saw it 😳${FOOT}`,
    `🔋 *BATTERY HACKED*\n\nBattery: 12% → Draining...\n11%... 10%... 9%...\nCharge it or phone DIES 💀${FOOT}`,
    `📂 *GALLERY DOWNLOADED*\n\n1,247 photos stolen...\nIncluding 37 DELETED photos 😱\nShould I post them? 👀${FOOT}`,
    `💬 *WHATSAPP CHATS READ*\n\n342 chats...\nTop chat: Your CRUSH 💘\nLast message: "Hey babe, I miss you 😍"${FOOT}`,
    `📞 *CALL HISTORY LEAKED*\n\nCalled EX 47 times last night 💀\nLongest call: 2h 34m at 2:47 AM 👀${FOOT}`,
    `💰 *BANK ACCOUNT ACCESSED*\n\nEcoCash balance: $0.37 😭😭\nLast transaction: $2 airtime...\nPOOR! Should I send you $1? 😂${FOOT}`,
    `🔍 *SEARCH HISTORY FOUND*\n\n1. "how to hide from Poundz"\n2. "how to delete chats permanently"\n3. "does my crush like me"\n4. "how to make money fast"\n😂😂😂 CAUGHT!${FOOT}`,
    `🎵 *MUSIC HISTORY*\n\nLast song: Cardican - Faded 🔥\nPlayed 89 times on repeat...\nYou are obsessed 😍${FOOT}`,
    `📸 *LAST SCREENSHOT FOUND*\n\nScreenshot of your crush's profile...\nTaken at 3:12 AM...\nYou were stalking 👀${FOOT}`,
    `👥 *CONTACTS STOLEN*\n\n1,024 contacts...\n"Mum ❤️" - Should I text her?\n"Ex 💔" - Should I text him/her?\n😈😈😈${FOOT}`,
    `⚠️ *WARNING: DELETING DATA...*\n\nDeleting Photos... 10%...\nDeleting Videos... 30%...\nDeleting Chats... 50%...\nSTOP ME IF YOU CAN 😈${FOOT}`,
    `🗑️ *DELETING SYSTEM32...*\n\nSystem files: 78% deleted...\nPhone will SHUT DOWN in 10 seconds...\n10... 9... 8...${FOOT}`,
    `📵 *LOCKING PHONE...*\n\nPhone LOCKED 🔒\nPassword changed to: POUNDZ123\nYou will NEVER open it again...\n...unless you beg 😂${FOOT}`,
    `📤 *SENDING YOUR PHOTOS TO GROUP...*\n\nUploading to POUNDZ GROUP...\nPhoto 1/1247 sent...\nPhoto 2/1247 sent...\nEveryone will see 👀👀👀${FOOT}`,
    `🚨 *CALLING POLICE...*\n\nCalling: 999...\nReason: ${v} is too ugly? 😂\nJust kidding, police not called...${FOOT}`,
    `💣 *VIRUS COUNTDOWN*\n\nYour phone will EXPLODE in:\n5... 💥\n4... 💥\n3... 💥\n2... 💥\n1... 💥${FOOT}`,
    `💥💥💥 *BOOM!* 💥💥💥\n\n...did it explode? 😂\nCheck your phone... still alive?${FOOT}`,
    detailsBox('😂 JUST KIDDING BRO!', [`😂 Nothing was hacked!`, `✅ No photos stolen!`, `✅ No bank touched!`, `✅ No phone locked!`, `✅ Your phone is 100% SAFE ✅`]),
    detailsBox('💀 HACK COMPLETE - PRANK!', [`💀 ${v} you got HACKED by POUNDZ-MD 😂`, `👀 Did you panic? Be honest`, `⌨️ Type .hack @friend to prank them too!`]),
    detailsBox('🦋 POUNDZ-MD - KING OF PRANKS', [`👑 King of Pranks`, `❌ No real hacking. Just fun.`, `❤️ Stay safe`]),
  ];
  const t = (text || '').toLowerCase();
  // ✅ FIXED - 1.2s-1.8s, fast = 800ms, slow = 2.5s
  const getDelay = () => t.includes('fast') ? 800 : t.includes('slow') ? 2500 : 1200 + Math.floor(Math.random() * 600);
  const isGroupChat = from?.endsWith?.('@g.us');
  // ✅ FIXED - Exactly 10 in group
  const stepsToSend = isGroupChat ? [...steps.slice(0, 9), steps[steps.length - 3]] : steps;
  if (isGroupChat) stepsToSend.push(detailsBox('😂 JUST KIDDING BRO!', [`😂 Full hack is 28 msgs - In groups I send 10 to avoid spam flag`, `⌨️ DM me .hack @friend for FULL 28-msg hack`]));
  for (let i = 0; i < stepsToSend.length; i++) {
    if (i > 0) await sleep(getDelay());
    try { await conn.sendMessage(from, { text: stepsToSend[i], mentions }, { quoted: i === 0 ? mek : undefined }); }
    catch { await conn.sendMessage(from, { text: stepsToSend[i], mentions }); }
  }
});
const ROASTS = ['You are so poor, your shadow left you for a richer person 😭', 'Your face is like WiFi - everyone is trying to disconnect 😂', 'You are proof that evolution can go backwards 🤡', 'Your brain is like a browser with 100 tabs open and none working 💀', 'You are so ugly, when you look in mirror, mirror says "no" 🪞', 'Your IQ is lower than your shoe size 👟', 'You talk too much, even Siri ignores you 🤖', 'You are like a cloud - when you disappear, day becomes beautiful ☀️'];
const JOKES = ['Why did chicken cross road? To see POUNDZ MD 😂', 'What do you call a fish without eyes? A fsh 🐟', 'Why is Zimbabwe so hot? Because Poundz is here 🔥', 'Knock knock... Who is there? Poundz. Poundz who? Poundz-MD fastest in Zim! 😤'];
const TRUTHS = ['Who is your crush? 👀', 'Have you ever stalked your ex? 😂', 'What is your biggest secret? 🤫', 'Have you ever lied to your parents? 😈'];
const DARES = ['Send "I love you" to your crush 😍', 'Change your profile pic to a clown 🤡', 'Text your ex "I miss you" 💀', 'Sing in voice note and send here 🎤'];
const FORTUNES = ['You will become rich in 2026 💰', 'Your crush will reply today ❤️', 'Poundz will make you famous 🔥', 'You will eat sadza 7 times this week 🍲'];
fcmd({ pattern: 'roast', desc: 'Roast someone', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('🔥 ROAST', [`🔥 Target: ${text || 'You'}`, `🔥 Roast: ${pick(ROASTS)}`, `😂 Prank only - love you ❤️`])));
fcmd({ pattern: 'joke', desc: 'Funny joke', category: 'fun' }, async ({ reply }) => reply(detailsBox('😂 JOKE', [`😂 ${pick(JOKES)}`, `🎮 Category: Funny`])));
fcmd({ pattern: 'meme', desc: 'Meme', category: 'fun' }, async ({ reply }) => reply(detailsBox('😂 MEME', [`😂 ${pick(JOKES)}`, `👥 Tag a friend who needs this 😂`])));
fcmd({ pattern: 'truth', desc: 'Truth question', category: 'fun' }, async ({ reply }) => reply(detailsBox('🤔 TRUTH', [`🤔 Question: ${pick(TRUTHS)}`, `⌨️ Answer honestly 👀`])));
fcmd({ pattern: 'dare', desc: 'Dare challenge', category: 'fun' }, async ({ reply }) => reply(detailsBox('😈 DARE', [`😈 Challenge: ${pick(DARES)}`, `⚠️ Do it or chicken 🐔`])));
fcmd({ pattern: 'fortune', desc: 'Fortune teller', category: 'fun' }, async ({ reply }) => reply(detailsBox('🔮 FORTUNE', [`🔮 ${pick(FORTUNES)}`, `🍀 Lucky Day: Today`])));
fcmd({ pattern: 'eightball', alias: ['8ball'], desc: 'Magic 8ball', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('🎱 MAGIC 8BALL', [`🎱 Question: ${text || 'Question'}`, `✅ Answer: ${pick(['Yes ✅', 'No ❌', 'Maybe 🤔', 'Definitely 🔥', 'Ask Poundz 😂', 'Never 💀'])}`])));
fcmd({ pattern: 'coinflip', alias: ['coin', 'flip'], desc: 'Coin flip', category: 'fun' }, async ({ reply }) => reply(detailsBox('🪙 COIN FLIP', [`🪙 Result: ${pick(['Heads 👑', 'Tails 🦅'])}`, `🎲 Random: 50/50`])));
fcmd({ pattern: 'dice', desc: 'Roll dice', category: 'fun' }, async ({ reply }) => reply(detailsBox('🎲 DICE', [`🎲 Rolled: ${Math.floor(Math.random() * 6) + 1}`, `🎲 Range: 1-6`])));
fcmd({ pattern: 'slot', desc: 'Slot machine', category: 'fun' }, async ({ reply }) => { const s = ['🍒', '🍋', '🍇', '💎', '🔥', '🦋']; const r = [pick(s), pick(s), pick(s)]; reply(detailsBox('🎰 SLOT MACHINE', [`🎰 Result: ${r.join(' | ')}`, r[0] === r[1] && r[1] === r[2] ? '🎉 JACKPOT! You won!' : '😢 Try again!'])); });
fcmd({ pattern: 'rps', desc: 'Rock paper scissors', category: 'fun' }, async ({ reply, text }) => { const you = (text || '').toLowerCase().trim(); const bot = pick(['rock', 'paper', 'scissors']); if (!['rock', 'paper', 'scissors'].includes(you)) return reply(detailsBox('✂️ RPS', [`⌨️ Usage: .rps rock / paper / scissors`])); const win = (you === 'rock' && bot === 'scissors') || (you === 'paper' && bot === 'rock') || (you === 'scissors' && bot === 'paper'); reply(detailsBox('✂️ ROCK PAPER SCISSORS', [`✂️ You: ${you} | Bot: ${bot}`, you === bot ? '🤝 Draw' : win ? '🎉 YOU WIN!' : '💀 Bot wins!'])); });
fcmd({ pattern: 'ship', desc: 'Ship 2 people', category: 'fun' }, async ({ reply, text }) => { const p = (text || '').split(' ').filter(Boolean); const pct = Math.floor(Math.random() * 101); reply(detailsBox('❤️ SHIP', [`❤️ ${p[0] || 'You'} + ${p[1] || 'Crush'}`, `💘 Match: ${pct}%`, pct > 70 ? '💍 MARRY NOW!' : pct > 40 ? '😍 Maybe...' : '💔 Just friends'])); });
fcmd({ pattern: 'rate', desc: 'Rate someone', category: 'fun' }, async ({ reply, text }) => { const r = Math.floor(Math.random() * 11); reply(detailsBox('⭐ RATE', [`⭐ Target: ${text || 'You'}`, `⭐ Rating: ${r}/10`, `💬 ${pick(['😍 Gorgeous!', '😂 Mid', '💀 Zero', '🔥 Fire!'])}`])); });
fcmd({ pattern: 'iq', desc: 'Fake IQ test', category: 'fun' }, async ({ reply, text }) => { const iq = Math.floor(Math.random() * 150) + 20; reply(detailsBox('🧠 IQ TEST', [`🧠 Target: ${text || 'You'}`, `🧠 IQ: ${iq}`, `💬 ${pick(['Genius! 🧠', 'Normal 🙂', 'Go back to school 😂'])}`, `😂 Prank only`])); });
fcmd({ pattern: 'ppsize', alias: ['pps'], desc: 'PP size prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('🍆 PP SIZE', [`🍆 Target: ${text || 'You'}`, `📏 Size: ${Math.floor(Math.random() * 20) + 1}cm`, `💬 ${pick(['😂 Tiny!', '🔥 Huge!', '💀 Invisible'])}`, `😂 Prank only`])));
fcmd({ pattern: 'quiz', desc: 'Quiz question', category: 'fun' }, async ({ reply }) => reply(detailsBox('🧠 QUIZ', [`🧠 Q: What is capital of Zimbabwe?`, `A) Harare B) Bulawayo C) Mutare`, `⌨️ Reply answer!`, `✅ Answer: A) Harare`])));
fcmd({ pattern: 'riddle', desc: 'Riddle', category: 'fun' }, async ({ reply }) => reply(detailsBox('🧩 RIDDLE', [`🧩 Q: What has keys but can't open locks?`, `✅ Answer: Piano 🎹`])));
fcmd({ pattern: 'pick', alias: ['choose'], desc: 'Pick one', category: 'fun' }, async ({ reply, text }) => { const o = (text || '').split(/,|\|/).map(s => s.trim()).filter(Boolean); if (!o.length) return reply(detailsBox('🎯 PICK', [`⌨️ Usage: .pick pizza, sadza, burger`])); reply(detailsBox('🎯 PICK', [`🎯 Options: ${o.join(', ')}`, `✅ I pick: ${pick(o)}`])); });
fcmd({ pattern: 'horoscope', desc: 'Horoscope', category: 'fun' }, async ({ reply, text }) => reply(detailsBox(`⭐ HOROSCOPE - ${(text || 'Aries').toUpperCase()}`, [`⭐ Sign: ${text || 'Aries'}`, `💰 Today: Lucky day! Money coming 💰`, `❤️ Love: Love coming ❤️`, `🍀 Lucky: Today`])));
fcmd({ pattern: 'zodiac', desc: 'Zodiac', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('♈ ZODIAC', [`♈ Sign: ${text || 'Leo'}`, `💬 You are brave, funny, and loved by Poundz 🔥`])));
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
  fcmd({ pattern, desc: `Fun ${pattern}`, category: 'fun' }, async ({ reply, text }) => reply(detailsBox(`🎮 FUN - ${pattern.toUpperCase()}`, [`${fn(text)}`, `🎮 Category: Fun`, `😂 Prank only`])));
}
fcmd({ pattern: 'scare', desc: 'Scare someone', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('😱 SCARE', [`😱 BOO! ${text || 'You'} got SCARED!`, `💓 Heart: 180 BPM!`, `😂 Did you jump?`])));
fcmd({ pattern: 'ghoststory', alias: ['horror'], desc: 'Scary ghost story', category: 'fun' }, async ({ reply }) => reply(detailsBox('👻 GHOST STORY', [`👻 Last night in Harare, a girl heard knocking at 3 AM...`, `Knock... Knock... Knock...`, `She opened the door... NO ONE WAS THERE...`, `But her phone typed alone: "POUNDZ IS WATCHING YOU" 💀`, `...and then her phone died at 3% 😱`])));
fcmd({ pattern: 'voodoo', desc: 'Voodoo curse prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('🧙 VOODOO CURSE', [`🧙 Target: ${text || 'You'}`, `🕯️ Candle lit... 💀 Doll stabbed...`, `🤧 You will sneeze 10x today`, `🔌 Lose your charger`, `😭 Crush will ignore you for 1 hour`, `⌨️ To break: Type .uncurse`])));
fcmd({ pattern: 'uncurse', desc: 'Break curse', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('✨ CURSE BROKEN', [`✨ ${text || 'You'} is free!`, `✅ No more sneezing, charger found`, `❤️ Crush will reply`])));
fcmd({ pattern: 'curse', desc: 'Curse someone', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('😈 CURSED', [`😈 Target: ${text || 'You'} IS CURSED!`, `🐢 For 24h: WiFi will be slow`, `📱 Phone will hang`, `🍲 Food will be cold`, `😂 Only Poundz can save you`])));
fcmd({ pattern: 'ex', desc: 'Ex prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('💔 EX ALERT', [`💔 ${text || 'You'}'s ex just viewed your status 👀`, `💬 Ex texted: "Hey, I miss you..."`, `❓ What will you do?`, `A) Block 💀 B) Reply 😍 C) Cry 😭`])));
fcmd({ pattern: 'crush', desc: 'Crush reveal prank', category: 'fun' }, async ({ reply, text }) => { const names = ['Poundz', 'Your best friend', 'Your teacher', 'Your ex', 'A celebrity', 'Someone in this group 👀']; reply(detailsBox('❤️ CRUSH REVEAL', [`❤️ ${text || 'You'}'s crush is: ${names[Math.floor(Math.random() * names.length)]}`, `🤫 Shhh... don't tell anyone`])); });
fcmd({ pattern: 'pickup', alias: ['rizz'], desc: 'Pickup line / rizz', category: 'fun' }, async ({ reply, text }) => { const lines = ['Are you WiFi? Because I am feeling the connection 📶❤️', 'Are you from Harare? Because you are hot like Zim sun ☀️😍', 'Do you have a map? I keep getting lost in your eyes 🗺️👀', 'Are you sadza? Because I want you every day 🍲❤️', 'You must be Poundz-MD, because you are the fastest to my heart ⚡❤️', 'Is your name Google? Because you have everything I am searching for 🔍❤️']; reply(detailsBox('😍 PICKUP LINE', [`😍 For: ${text || 'your crush'}`, `💬 "${lines[Math.floor(Math.random() * lines.length)]}"`, `❤️ Good luck!`])); });
fcmd({ pattern: 'compliment', desc: 'Compliment someone', category: 'fun' }, async ({ reply, text }) => { const c = ['You are beautiful like Victoria Falls 😍', 'Your smile can light up Harare ☀️', 'You are smarter than Poundz AI 🧠', 'You are the best person in this group 👑', 'Your vibe is 🔥🔥🔥']; reply(detailsBox('💐 COMPLIMENT', [`💐 For: ${text || 'You'}`, `💬 ${c[Math.floor(Math.random() * c.length)]}`])); });
fcmd({ pattern: 'insult', desc: 'Funny insult', category: 'fun' }, async ({ reply, text }) => { const ins = ['Your phone is smarter than you 📱😂', 'You are like expired sadza - no one wants you 🍲💀', 'If laziness was a job, you would be CEO 😴', 'Your jokes are drier than Kalahari desert 🏜️']; reply(detailsBox('🤡 INSULT', [`🤡 For: ${text || 'You'}`, `💬 ${ins[Math.floor(Math.random() * ins.length)]}`, `❤️ Just prank bro, love you`])); });
fcmd({ pattern: 'troll', desc: 'Troll someone', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('🧌 TROLLED!', [`🧌 ${text || 'You'} just got TROLLED by Poundz!`, `😂 You thought this was real?`, `💀 L + ratio + you fell for it`])));
fcmd({ pattern: 'fakeid', desc: 'Fake ID card prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('🪪 FAKE ID', [`🪪 Name: ${text || 'Poundz Fan'}`, `👴 Age: 99 years old`, `🇿🇼 Country: Zimbabwe`, `😴 Job: Professional Sleeper`, `❤️ Status: Wanted by Crush`, `🆔 ID: ZW-POUNDZ-123456`, `😂 Prank only`])));
fcmd({ pattern: 'fakecall', desc: 'Fake incoming call prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('📞 FAKE CALL', [`📞 Caller: ${text || 'Your Crush'} ❤️`, `🔔 Ring... Ring... Ring...`, `😱 Pick up! Or they will think you are ignoring them`, `😂 Prank only`])));
fcmd({ pattern: 'fakechat', desc: 'Fake chat prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox(`💬 FAKE CHAT - ${(text || 'Crush').toUpperCase()}`, [`💬 Crush: Hey... 😍`, `💬 You: Hi... 🥺`, `💬 Crush: I like you...`, `💬 You: Really?? 😱`, `💬 Crush: Yes, will you be mine? ❤️`, `😭 ...then you woke up. It was a dream`])));
fcmd({ pattern: 'bomb', desc: 'Fake bomb prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('💣 FAKE BOMB', [`💣 Bomb planted on ${text || 'You'}'s phone!`, `⏳ Explodes in: 5... 4... 3... 2... 1...`, `💥 BOOM! 💥`, `😂 Just kidding! It was a water bomb 💦`])));
fcmd({ pattern: 'virus', desc: 'Fake virus prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('🦠 FAKE VIRUS', [`🦠 Virus detected on ${text || 'You'}!`, `⚠️ 99 viruses found!`, `⚠️ Phone infected!`, `😂 Just kidding - phone is clean ✅`, `🛡️ Poundz Antivirus protected you`])));
fcmd({ pattern: 'jail', desc: 'Send to jail prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('🚔 JAILED!', [`🚔 ${text || 'You'} ARRESTED!`, `❌ Crime: Stealing hearts ❤️`, `📅 Sentence: 99 years in Poundz Prison`, `💀 Cellmate: Your ex`, `😘 Bail: 1 kiss`])));
fcmd({ pattern: 'wanted', desc: 'Wanted poster prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('🚨 WANTED!', [`🚨 Name: ${text || 'You'}`, `💰 Reward: $1,000,000`, `❌ Crime: Being too fine 😍`, `👀 Last seen: In this group`, `📞 If you see them, call Poundz`])));
fcmd({ pattern: 'caught', desc: 'Caught prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('📸 CAUGHT!', [`📸 ${text || 'You'} was caught...`, `👀 Stalking your crush's profile at 3 AM`, `📸 Screenshot taken! Evidence saved! 😂`])));
fcmd({ pattern: 'secret', desc: 'Secret prank', category: 'fun' }, async ({ reply, text }) => reply(detailsBox('🤫 SECRET!', [`🤫 ${text || 'You'} has a secret...`, `👀 They like someone in this group`, `🔤 Initial: ${((text || 'P').trim()[0] || 'P').toUpperCase()}...`, `🤫 Don't tell anyone!`])));
console.log('[POUNDZ] plugins/fun.js loaded - FINAL - HACK FIXED fast/slow + 90+ FUN');
