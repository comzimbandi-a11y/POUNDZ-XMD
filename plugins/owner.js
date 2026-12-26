// plugins/owner/owner.js - FINAL - owner + 30 REAL COMMANDS - FIXED
const axios = require('axios');
const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const { num } = require('../lib/utils');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const getBotNum = (conn) => num(conn?.user?.id || '');
const getOwnerName = () => settings.get('ownerName') || 'Dev Poundz';
const getOwnerNum = (conn) => settings.get('ownerNumber') ? num(settings.get('ownerNumber')) : getBotNum(conn);
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
function rcmd(opts, fn) {
  return cmd(opts, async (ctx) => {
    try { await ctx.conn.sendMessage(ctx.from, { react: { text: '✅', key: ctx.mek.key } }).catch(() => {}); } catch {}
    try { await fn(ctx); } catch (e) { console.log('[POUNDZ] owner failed:', e.message); try { await ctx.reply('❌ Failed' + FOOT); } catch {} }
  });
}
function getTarget(ctx) {
  const c = ctx.mek?.message?.extendedTextMessage?.contextInfo;
  if (c?.mentionedJid?.length) return c.mentionedJid[0];
  if (c?.participant) return c.participant;
  if (ctx.text) { const n = ctx.text.replace(/[^0-9]/g, ''); if (n) return n + '@s.whatsapp.net'; }
  return null;
}

// ✅ FIX 1 - Owner vCard = Real owner, not bot
rcmd({ pattern: 'owner', alias: ['poundz', 'dev', 'creator'], desc: 'Show bot owner', category: 'main' }, async ({ conn, from, mek, reply }) => {
  const botNum = getBotNum(conn);
  const ownerNum = getOwnerNum(conn);
  const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nTEL;type=CELL;waid=${ownerNum}:+${ownerNum}\nEND:VCARD`;
  await conn.sendMessage(from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, { quoted: mek }).catch(() => {});
  await reply(detailsBox('👑 OWNER DETAILS', [`👑 Name: ${getOwnerName()}`, `📱 Owner: +${ownerNum}`, settings.get('ownerNumber') ? `📱 Extra Owner: +${settings.get('ownerNumber')}` : `📱 Extra Owner: N/A`, `🤖 Bot: +${botNum}`, `📦 Bot: POUNDZ-MD v1.0.1`]));
});

// ✅ FIX 2 - Fallback = sender, not group JID
rcmd({ pattern: 'getbio2', alias: ['bio'], desc: 'Get bio - REAL fetchStatus', category: 'tools' }, async ({ conn, mek, reply, text, sender }) => {
  const t = getTarget({ mek, text }) || sender || mek.key.participant || mek.key.remoteJid;
  const s = await conn.fetchStatus(t).catch(() => null);
  reply(detailsBox('📝 BIO DETAILS', [`👤 User: @${num(t)}`, `📱 Number: +${num(t)}`, `📝 Bio: ${s?.status || 'No bio / private'}`, `🕑 Set: ${s?.setAt ? new Date(s.setAt).toLocaleString('en-GB') : 'Unknown'}`]));
});
rcmd({ pattern: 'getpp2', alias: ['pp'], desc: 'Get profile pic - REAL', category: 'tools' }, async ({ conn, mek, from, reply, text, sender }) => {
  const t = getTarget({ mek, text }) || sender || mek.key.participant || mek.key.remoteJid;
  const url = await conn.profilePictureUrl(t, 'image').catch(() => null);
  if (!url) return reply(`❌ No profile pic for @${num(t)}${FOOT}`);
  await conn.sendMessage(from, { image: { url }, caption: detailsBox('🖼️ PROFILE PIC', [`👤 User: @${num(t)}`, `📱 Number: +${num(t)}`, `🖼️ Type: Profile Picture`]) }, { quoted: mek });
});
rcmd({ pattern: 'isblocked', desc: 'Check who YOU blocked - REAL', category: 'tools' }, async ({ conn, reply }) => {
  const list = await conn.fetchBlocklist().catch(() => []);
  reply(detailsBox('🚫 BLOCKED LIST', [`🚫 Total Blocked: ${list.length}`, `📋 List:`, ...(list.length ? list.slice(0, 20).map(n => `› +${num(n)}`) : ['None'])]));
});
rcmd({ pattern: 'mynumber2', alias: ['myjid'], desc: 'My number + JID + LID - REAL', category: 'general' }, async ({ conn, reply }) => {
  reply(detailsBox('📱 BOT NUMBER DETAILS', [`📱 Bot: +${getBotNum(conn)}`, `🆔 JID: ${conn.user.id}`, `🆔 LID: ${conn.user.lid || 'none'}`, `👤 Name: ${conn.user.name || 'POUNDZ-MD'}`, `📦 Version: v1.0.1`]));
});

rcmd({ pattern: 'grouplist', alias: ['allgroups'], desc: 'List all groups - REAL', category: 'group' }, async ({ conn, reply }) => {
  const g = await conn.groupFetchAllParticipating(); const list = Object.values(g);
  reply(detailsBox('👥 GROUPS DETAILS', [`👥 Total Groups: ${list.length}`, `📋 List:`, ...list.map((x, i) => `${i + 1}. ${x.subject} (${x.participants.length} members) - ${x.id}`)]));
});
rcmd({ pattern: 'groupid', desc: 'Get this group ID - REAL', category: 'group', group: true }, async ({ from, reply }) => reply(detailsBox('🆔 GROUP ID', [`🆔 Group ID: ${from}`, `📋 Copy this ID for settings`])));
rcmd({ pattern: 'groupowner', desc: 'Who created group - REAL', category: 'group', group: true }, async ({ conn, from, mek, reply }) => {
  const meta = await conn.groupMetadata(from).catch(() => null);
  if (!meta?.owner) return reply(`❌ Owner unknown${FOOT}`);
  await conn.sendMessage(from, { text: detailsBox('👑 GROUP OWNER', [`👑 Owner: @${num(meta.owner)}`, `📱 Number: +${num(meta.owner)}`, `👥 Group: ${meta.subject}`, `👥 Members: ${meta.participants.length}`]), mentions: [meta.owner] }, { quoted: mek });
});
rcmd({ pattern: 'groupcreated', desc: 'When group created - REAL', category: 'group', group: true }, async ({ conn, from, reply }) => {
  const meta = await conn.groupMetadata(from).catch(() => null);
  reply(detailsBox('📅 GROUP CREATED', [`👥 Group: ${meta?.subject || 'Unknown'}`, `📅 Created: ${meta?.creation ? new Date(meta.creation * 1000).toLocaleString('en-GB', { timeZone: 'Africa/Harare' }) : 'Unknown'}`, `👑 Owner: ${meta?.owner ? '+' + num(meta.owner) : 'Unknown'}`, `👥 Members: ${meta?.participants?.length || 'N/A'}`]));
});
rcmd({ pattern: 'checkonline', desc: 'Check who is online - REAL presence', category: 'group', group: true }, async ({ conn, from, reply, participants }) => {
  for (const p of participants.slice(0, 10)) { await conn.presenceSubscribe(p.id).catch(() => {}); }
  reply(detailsBox('👁️ ONLINE CHECK', [`👁️ Subscribed: First 10 members`, `👥 Group Members: ${participants.length}`, `⚠️ Note: WhatsApp API does not allow listing all online users - real limit`]));
});
rcmd({ pattern: 'setgname2', alias: ['rename'], desc: 'Rename group - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply }) => {
  if (!text) return reply(`Usage: .rename New Name${FOOT}`);
  await conn.groupUpdateSubject(from, text); reply(detailsBox('✅ GROUP RENAMED', [`✅ New Name: ${text}`, `🆔 Group ID: ${from}`]));
});

rcmd({ pattern: 'onlinestatus', alias: ['online'], desc: 'Set bot online - REAL', category: 'owner', owner: true }, async ({ conn, reply }) => { await conn.sendPresenceUpdate('available').catch(() => {}); reply(detailsBox('✅ ONLINE', [`✅ Bot set to ONLINE`, `🤖 Bot: +${getBotNum(conn)}`])); });
rcmd({ pattern: 'offlinestatus', alias: ['offline'], desc: 'Set bot offline - REAL', category: 'owner', owner: true }, async ({ conn, reply }) => { await conn.sendPresenceUpdate('unavailable').catch(() => {}); reply(detailsBox('✅ OFFLINE', [`✅ Bot set to OFFLINE (still works)`, `🤖 Bot: +${getBotNum(conn)}`])); });
rcmd({ pattern: 'typing', desc: 'Show typing for 5s - REAL', category: 'tools' }, async ({ conn, from, reply }) => { await conn.sendPresenceUpdate('composing', from); setTimeout(() => conn.sendPresenceUpdate('paused', from).catch(() => {}), 5000); reply(detailsBox('⌨️ TYPING', [`⌨️ Typing... for 5s`, `👥 Chat: ${from}`])); });
rcmd({ pattern: 'recording', desc: 'Show recording for 5s - REAL', category: 'tools' }, async ({ conn, from, reply }) => { await conn.sendPresenceUpdate('recording', from); setTimeout(() => conn.sendPresenceUpdate('paused', from).catch(() => {}), 5000); reply(detailsBox('🎙️ RECORDING', [`🎙️ Recording... for 5s`, `👥 Chat: ${from}`])); });

rcmd({ pattern: 'weather2', alias: ['w2'], desc: 'Weather - REAL wttr.in', category: 'tools' }, async ({ text, reply }) => {
  if (!text) return reply(`Usage: .weather2 Harare${FOOT}`);
  try { const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(text)}?format=j1`, { timeout: 15000 }); const c = data.current_condition?.[0]; if (!c) return reply(`❌ Not found${FOOT}`); reply(detailsBox(`🌤 WEATHER - ${text.toUpperCase()}`, [`🌤 Condition: ${c.weatherDesc?.[0]?.value}`, `🌡 Temp: ${c.temp_C}°C (Feels ${c.FeelsLikeC}°C)`, `💧 Humidity: ${c.humidity}%`, `💨 Wind: ${c.windspeedKmph} km/h`, `👁 Visibility: ${c.visibility} km`, `📍 Location: ${text}`])); } catch { reply(`❌ Weather failed${FOOT}`); }
});
rcmd({ pattern: 'define2', alias: ['dict2'], desc: 'Dictionary - REAL', category: 'tools' }, async ({ text, reply }) => {
  if (!text) return reply(`Usage: .define2 hello${FOOT}`);
  try { const { data } = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(text)}`, { timeout: 15000 }); const m = data[0].meanings[0]; reply(detailsBox(`📖 DICTIONARY - ${data[0].word.toUpperCase()}`, [`📖 Word: ${data[0].word}`, `🏷 Type: ${m.partOfSpeech}`, `📝 Definition: ${m.definitions[0].definition}`, `💬 Example: ${m.definitions[0].example || 'N/A'}`, `🔊 Phonetic: ${data[0].phonetic || 'N/A'}`])); } catch { reply(`❌ No definition for ${text}${FOOT}`); }
});
rcmd({ pattern: 'currency2', alias: ['forex'], desc: 'Currency - REAL open.er-api', category: 'tools' }, async ({ args, reply }) => {
  const amt = parseFloat(args[0]); const from = (args[1] || 'USD').toUpperCase(); const to = (args[2] || 'ZWL').toUpperCase();
  if (!amt) return reply(`Usage: .currency2 100 USD ZWL${FOOT}`);
  try { const { data } = await axios.get(`https://open.er-api.com/v6/latest/${from}`, { timeout: 15000 }); const rate = data.rates[to]; if (!rate) return reply(`❌ Currency ${to} not found${FOOT}`); reply(detailsBox('💱 CURRENCY', [`💱 ${amt} ${from} = ${(amt * rate).toFixed(2)} ${to}`, `📈 Rate: 1 ${from} = ${rate} ${to}`, `🕑 Updated: ${data.time_last_update_utc || ''}`])); } catch { reply(`❌ Forex failed${FOOT}`); }
});
rcmd({ pattern: 'news2', alias: ['headlines'], desc: 'Top headlines - REAL', category: 'tools' }, async ({ reply }) => {
  try { const { data } = await axios.get(`https://api.spaceflightnewsapi.net/v4/articles/?limit=5`, { timeout: 15000 }); reply(detailsBox('📰 HEADLINES (SPACE)', data.results.map((a, i) => `${i + 1}. ${a.title}\n   🔗 ${a.url}\n   📅 ${new Date(a.published_at).toLocaleDateString('en-GB')}`))); } catch { reply(`❌ News failed${FOOT}`); }
});
rcmd({ pattern: 'crypto', alias: ['btc'], desc: 'Crypto price - REAL CoinGecko', category: 'tools' }, async ({ text, reply }) => {
  const coin = (text || 'bitcoin').toLowerCase();
  try { const { data } = await axios.get(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(coin)}&vs_currencies=usd&include_24hr_change=true`, { timeout: 15000 }); const p = data[coin]; if (!p) return reply(`❌ Coin ${coin} not found. Try: bitcoin, ethereum, solana, dogecoin${FOOT}`); reply(detailsBox(`🪙 ${coin.toUpperCase()} PRICE`, [`🪙 Coin: ${coin.toUpperCase()}`, `💵 Price: $${p.usd.toLocaleString()}`, `📈 24h Change: ${p.usd_24h_change?.toFixed(2)}%`, `🕑 Updated: Now`])); } catch { reply(`❌ Crypto failed - CoinGecko rate limit, try again${FOOT}`); }
});
rcmd({ pattern: 'joke2', desc: 'Joke - REAL API', category: 'fun' }, async ({ reply }) => { try { const { data } = await axios.get('https://official-joke-api.appspot.com/random_joke', { timeout: 10000 }); reply(detailsBox('😂 JOKE', [`😂 ${data.setup}`, ``, `${data.punchline}`, ``, `🏷 Type: ${data.type || 'General'}`])); } catch { reply(`😂 Why did Poundz cross road? To be fastest in Zim!${FOOT}`); } });
rcmd({ pattern: 'fact2', desc: 'Fact - REAL API', category: 'fun' }, async ({ reply }) => { try { const { data } = await axios.get('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en', { timeout: 10000 }); reply(detailsBox('🧠 RANDOM FACT', [`🧠 Fact: ${data.text}`, `🔗 Source: ${data.source || 'uselessfacts'}`, `🆔 ID: ${data.id || 'N/A'}`])); } catch { reply(`🧠 Fact: Zimbabwe has 16 official languages${FOOT}`); } });
rcmd({ pattern: 'quote2', desc: 'Quote - REAL API', category: 'fun' }, async ({ reply }) => { try { const { data } = await axios.get('https://dummyjson.com/quotes/random', { timeout: 10000 }); reply(detailsBox('💭 QUOTE', [`💭 "${data.quote}"`, `— ${data.author}`, `🏷 Tags: ${(data.tags || []).join(', ') || 'N/A'}`])); } catch { reply(`💭 "Never give up" - Dev Poundz${FOOT}`); } });
rcmd({ pattern: 'cat', desc: 'Random cat pic - REAL', category: 'fun' }, async ({ conn, mek, from, reply }) => { try { const { data } = await axios.get('https://api.thecatapi.com/v1/images/search', { timeout: 15000 }); await conn.sendMessage(from, { image: { url: data[0].url }, caption: detailsBox('🐱 RANDOM CAT', [`🐱 Random Cat`, `🆔 ID: ${data[0].id || 'N/A'}`, `📏 Size: ${data[0].width}x${data[0].height}`]) }, { quoted: mek }); } catch { reply(`❌ Cat failed${FOOT}`); } });
rcmd({ pattern: 'dog', desc: 'Random dog pic - REAL', category: 'fun' }, async ({ conn, mek, from, reply }) => { try { const { data } = await axios.get('https://dog.ceo/api/breeds/image/random', { timeout: 15000 }); await conn.sendMessage(from, { image: { url: data.message }, caption: detailsBox('🐶 RANDOM DOG', [`🐶 Random Dog`, `🐕 Breed: ${data.message.split('/')[4] || 'Unknown'}`, `🔗 ${data.message}`]) }, { quoted: mek }); } catch { reply(`❌ Dog failed${FOOT}`); } });
rcmd({ pattern: 'meme2', desc: 'Random meme - REAL', category: 'fun' }, async ({ conn, mek, from, reply }) => { try { const { data } = await axios.get('https://meme-api.com/gimme', { timeout: 15000 }); await conn.sendMessage(from, { image: { url: data.url }, caption: detailsBox('😂 RANDOM MEME', [`😂 ${data.title}`, `👤 r/${data.subreddit}`, `👍 Upvotes: ${data.ups || 'N/A'}`]) }, { quoted: mek }); } catch { reply(`❌ Meme failed${FOOT}`); } });
rcmd({ pattern: 'ip', desc: 'My IP info - REAL (bot server IP)', category: 'tools' }, async ({ reply }) => { try { const { data } = await axios.get('https://ipapi.co/json/', { timeout: 15000 }); reply(detailsBox('🌐 BOT SERVER IP', [`🌐 IP: ${data.ip}`, `🌍 Country: ${data.country_name} ${data.country_code}`, `🏙 City: ${data.city}`, `🏢 ISP: ${data.org}`, `⏰ Timezone: ${data.timezone}`])); } catch { reply(`❌ IP failed${FOOT}`); } });
// ✅ FIX 3 - uptime2 uses real conn
rcmd({ pattern: 'uptime2', alias: ['ping2'], desc: 'Real ping + uptime', category: 'general' }, async ({ conn, reply }) => { const s = Date.now(); await axios.get('https://api.github.com', { timeout: 10000 }).catch(() => {}); reply(detailsBox('🏓 PING + UPTIME', [`🏓 Ping: ${Date.now() - s}ms`, `⏱ Uptime: ${Math.floor(process.uptime() / 3600)}h ${Math.floor((process.uptime() % 3600) / 60)}m ${Math.floor(process.uptime() % 60)}s`, `💾 Memory: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)} MB`, `🤖 Bot: +${getBotNum(conn)}`])); });
rcmd({ pattern: 'speedtest2', desc: 'Real speed test', category: 'general' }, async ({ reply }) => { const t = Date.now(); await axios.get('https://api.github.com', { timeout: 10000 }).catch(() => {}); const a = Date.now() - t; const t2 = Date.now(); await axios.get('https://google.com', { timeout: 10000 }).catch(() => {}); reply(detailsBox('⚡ SPEED TEST', [`⚡ GitHub: ${a}ms`, `⚡ Google: ${Date.now() - t2}ms`, `⚡ Total: ${a + (Date.now() - t2)}ms`])); });
rcmd({ pattern: 'time2', alias: ['hararetime'], desc: 'Harare time - REAL', category: 'general' }, async ({ reply }) => { reply(detailsBox('🕑 HARARE TIME', [`🕑 Time: ${new Date().toLocaleString('en-GB', { timeZone: 'Africa/Harare' })}`, `📅 Date: ${new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Harare', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`, `🌍 Timezone: Africa/Harare (GMT+2)`])); });
rcmd({ pattern: 'date2', desc: 'Date in many zones - REAL', category: 'general' }, async ({ reply }) => { const f = (tz) => new Date().toLocaleString('en-GB', { timeZone: tz }); reply(detailsBox('📅 DATE / TIME - WORLD', [`🇿🇼 Harare: ${f('Africa/Harare')}`, `🇿🇦 Joburg: ${f('Africa/Johannesburg')}`, `🇬🇧 London: ${f('Europe/London')}`, `🇺🇸 New York: ${f('America/New_York')}`, `🇦🇪 Dubai: ${f('Asia/Dubai')}`])); });
console.log('[POUNDZ] plugins/owner/owner.js loaded - FIXED - Owner vCard + Bio/PP sender fallback + Uptime bot number');
