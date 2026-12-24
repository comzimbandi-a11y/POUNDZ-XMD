const axios = require('axios');
const { cmd } = require('../lib/registry');
const { num } = require('../lib/utils');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
const getBotNum = (conn) => num(conn?.user?.id || '');
const getOwnerNum = (conn) => getBotNum(conn);
const DL_REACTS = { botnumber: '📱', botnum: '📱', mynumber: '📱', dl: '📥', download: '📥', dlall: '📥', play: '🎵', song: '🎵', mp3: '🎵', ytmp3: '🎵', video: '🎬', mp4: '🎬', ytv: '🎬', ytmp4: '🎬', facebook: '📘', fb: '📘', tiktok: '🎵', ttmp3: '🎵', ttaudio: '🎵', tt: '🎵', tiktokvideo: '🎵', ttdl: '🎵', ig: '📸', insta: '📸', apk: '📦', app: '📦', playstore: '📦', application: '📦', apkdl: '📦', tts: '🔊', gitclone: '📦', yts: '🔍', ytsearch: '🔍', shorts: '🎬', reels: '🎬', x: '🐦', twitter: '🐦', pinterest: '📌', pin: '📌', capcut: '✂️', mediafire: '📁', mf: '📁', spotify: '🎵', soundcloud: '🎵', scdl: '🎵', image: '🖼️', wallpaper: '🖼️' };
function dcmd(opts, fn) {
  return cmd(opts, async (ctx) => {
    try { const emoji = DL_REACTS[(ctx.name || opts.pattern || '').toLowerCase()] || '📥'; await ctx.conn.sendMessage(ctx.from, { react: { text: emoji, key: ctx.mek.key } }).catch(() => {}); } catch {}
    try { await fn(ctx); } catch (e) { console.log('[POUNDZ] download failed:', e.message); try { await ctx.reply('❌ Command failed' + FOOT); } catch {} }
  });
}
const clean = (s) => String(s || 'file').replace(/[\\/:*?"<>|]/g, '').slice(0, 60) || 'file';
const fmtSize = (b) => !b ? 'N/A' : b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1024).toFixed(0) + ' KB';
const fmtDur = (s) => { if (!s) return 'N/A'; s = Number(s); if (isNaN(s)) return String(s); const m = Math.floor(s / 60), sec = Math.floor(s % 60); return `${m}:${String(sec).padStart(2, '0')}`; };
const getText = (ctx) => (ctx.text || (ctx.args ? ctx.args.join(' ').trim() : '') || '').trim();
const extractUrl = (s) => { const m = String(s || '').match(/https?:\/\/[^\s]+/i); return m ? m[0].replace(/[),.]+$/, '') : String(s || '').trim(); };
const getLink = (ctx) => extractUrl(getText(ctx));
const getJid = (ctx) => ctx.from || ctx.mek?.key?.remoteJid;
const withTimeout = (p, ms, msg) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(msg || 'timeout')), ms))]);
async function buf(u) { try { const { data } = await axios.get(u, { responseType: 'arraybuffer', timeout: 25000, maxContentLength: 100 * 1024 * 1024, headers: { 'User-Agent': 'Mozilla/5.0' } }); return Buffer.from(data); } catch { return null; } }
async function getJson(u, timeout = 15000) { try { const { data } = await axios.get(u, { timeout, headers: { 'User-Agent': 'Mozilla/5.0' } }); return data; } catch { return null; } }
function cleanFb(url) { try { const u = new URL(url); if (u.hostname.includes('facebook.com')) return `https://www.facebook.com${u.pathname}`; if (u.hostname.includes('fb.watch')) return url.split('?')[0]; return url.split('?')[0]; } catch { return url.split('?')[0]; } }
async function getYt(q) {
  const tries = [
    async () => { const d = await getJson(`https://api.siputzx.my.id/api/search/youtube?query=${encodeURIComponent(q)}`); const v = d?.data?.[0] || d?.result?.[0]; if (v?.url) return { title: v.title, url: v.url, channel: v.author?.name || v.author || 'Unknown', duration: v.duration || '', views: v.views || '', thumbnail: v.thumbnail }; return null; },
    async () => { const d = await getJson(`https://api.agatz.xyz/api/ytsearch?message=${encodeURIComponent(q)}`); const v = d?.data?.[0]; if (v?.url) return { title: v.title, url: v.url, channel: v.channel || 'Unknown', duration: v.duration || '', views: v.views || '', thumbnail: v.thumbnail }; return null; },
    async () => { const d = await getJson(`https://api.ryzendesu.vip/api/search/youtube?query=${encodeURIComponent(q)}`); const v = d?.result?.[0]; if (v?.url) return { title: v.title, url: v.url, channel: v.author || 'Unknown', duration: v.duration || '', views: v.views || '', thumbnail: v.thumbnail }; return null; },
    async () => { const d = await getJson(`https://api.vreden.my.id/api/ytsearch?query=${encodeURIComponent(q)}`); const v = d?.result?.[0] || d?.data?.[0]; if (v?.url || v?.link) return { title: v.title, url: v.url || v.link, channel: v.channel || v.author?.name || v.author || 'Unknown', duration: v.duration?.timestamp || v.duration || '', views: v.views || v.viewCount || '', thumbnail: v.thumbnail || v.thumb || v.image }; return null; },
    async () => { const d = await getJson(`https://apis.davidcyriltech.my.id/search/youtube?query=${encodeURIComponent(q)}`); const v = d?.result?.[0]; if (v?.url) return { title: v.title, url: v.url, channel: v.author || 'Unknown', duration: v.duration, views: v.views || '', thumbnail: v.thumbnail }; return null; },
    async () => { const d = await getJson(`https://piped.video/api/v1/search?q=${encodeURIComponent(q)}&filter=videos`); const v = Array.isArray(d) ? d[0] : null; if (v?.url) return { title: v.title, url: `https://youtu.be/${v.url.split('/watch?v=')[1] || v.url}`, channel: v.uploaderName || 'Unknown', duration: v.duration || '', views: v.views || '', thumbnail: v.thumbnail }; return null; },
  ];
  for (const fn of tries) { try { const r = await fn(); if (r?.url && !r.url.includes('results?search_query')) return r; } catch {} }
  return { title: q, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, channel: 'YouTube Search', duration: '', views: '', thumbnail: null, isSearchOnly: true };
}
async function getYtMp3(url) {
  if (!url.includes('youtu')) return { dl: null };
  const tries = [`https://api.siputzx.my.id/api/dl/youtube/mp3?url=${encodeURIComponent(url)}`, `https://api.agatz.xyz/api/ytmp3?url=${encodeURIComponent(url)}`, `https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(url)}`, `https://apis.davidcyriltech.my.id/download/ytmp3?url=${encodeURIComponent(url)}`];
  for (const u of tries) { try { const d = await getJson(u, 30000); const dl = d?.data?.download || d?.data?.url || d?.result?.download?.url || d?.result?.url || d?.result?.download_url || d?.download || d?.url; if (dl) return { dl }; } catch {} }
  return { dl: null };
}
async function getYtMp4(url) {
  if (!url.includes('youtu')) return { dl: null };
  const tries = [`https://api.siputzx.my.id/api/dl/youtube/mp4?url=${encodeURIComponent(url)}`, `https://api.agatz.xyz/api/ytmp4?url=${encodeURIComponent(url)}`, `https://api.vreden.my.id/api/ytmp4?url=${encodeURIComponent(url)}`, `https://apis.davidcyriltech.my.id/download/ytmp4?url=${encodeURIComponent(url)}`];
  for (const u of tries) { try { const d = await getJson(u, 30000); const dl = d?.data?.download || d?.data?.url || d?.result?.download?.url || d?.result?.url || d?.result?.download_url || d?.download || d?.url; if (dl) return { dl }; } catch {} }
  return { dl: null };
}
async function dlTikTok(url) { const a = await getJson(`https://tikwm.com/api/?url=${encodeURIComponent(url)}`, 20000); const data = a?.data || {}; return { video: data.play || data.wmplay || null, audio: data.music || null, data }; }
async function dlFacebook(url) { url = cleanFb(url); let d = await getJson(`https://api.vreden.my.id/api/fbdownload?url=${encodeURIComponent(url)}`, 15000); let dl = d?.result?.[0]?.url || d?.result?.url || null; if (!dl) { d = await getJson(`https://apis.davidcyriltech.my.id/download/facebook?url=${encodeURIComponent(url)}`, 15000); dl = d?.result?.download_url || d?.result?.url || null; } return dl; }
async function dlInstagram(url) { let d = await getJson(`https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(url)}`, 15000); let dl = d?.result?.[0]?.url || d?.result?.url || null; if (!dl) { d = await getJson(`https://apis.davidcyriltech.my.id/download/instagram?url=${encodeURIComponent(url)}`, 15000); dl = d?.result?.download_url || d?.result?.url || null; } return dl; }

dcmd({ pattern: 'botnumber', alias: ['botnum', 'mynumber'], desc: 'Show bot + owner number', category: 'download' }, async ({ conn, reply }) => reply(`🤖 *BOT NUMBER*\n\n📱 Bot Number: +${getBotNum(conn)}\n👑 Owner Number: +${getOwnerNum(conn)}\n🆔 JID: ${conn.user.id}\n\nBot is connected ✅${FOOT}`));
dcmd({ pattern: 'dl', alias: ['download', 'dlall'], desc: 'Universal downloader - any link', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const link = getLink(ctx); const jid = getJid(ctx);
  if (!link || !link.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop a link\nUsage: .dl <tiktok / fb / ig / youtube / x / pinterest link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... detecting link 🔥\n🔗 ${link}\n📱 Bot: +${getBotNum(conn)}${FOOT}`);
    const l = link.toLowerCase();
    const run = async () => {
      if (l.includes('tiktok.com') || l.includes('vm.tiktok') || l.includes('vt.tiktok')) { const { video, data } = await dlTikTok(link); if (!video) return reply(`*POUNDZ-MD* 😭\n\nTikTok failed. Link must be public${FOOT}`); const f = await buf(video); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`); return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n🎵 *${clean(data.title || 'TikTok Video')}*\n👤 @${data.author?.unique_id || 'Unknown'}\n📱 Bot: +${getBotNum(conn)}\n🔗 ${link}${FOOT}` }, { quoted: mek }); }
      if (l.includes('facebook.com') || l.includes('fb.watch') || l.includes('fb.gg')) { const dl = await dlFacebook(link); if (!dl) return reply(`*POUNDZ-MD* 😭\n\nFB failed. Use clean link, no ?mibextid=${FOOT}`); const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`); return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📘 Facebook Video\n💾 ${fmtSize(f.length)}\n📱 Bot: +${getBotNum(conn)}\n🔗 ${link}${FOOT}` }, { quoted: mek }); }
      if (l.includes('instagram.com') || l.includes('instagr.am')) { const dl = await dlInstagram(link); if (!dl) return reply(`*POUNDZ-MD* 😭\n\nIG failed. Account must be public${FOOT}`); const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`); return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📸 Instagram Video\n💾 ${fmtSize(f.length)}\n📱 Bot: +${getBotNum(conn)}\n🔗 ${link}${FOOT}` }, { quoted: mek }); }
      if (l.includes('youtube.com') || l.includes('youtu.be')) { const { dl } = await getYtMp4(link); if (!dl) return reply(`*POUNDZ-MD* 😭\n\nYT link failed\n🔗 ${link}\nTry .play <song name>${FOOT}`); const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`); return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n🎬 YouTube Video\n💾 ${fmtSize(f.length)}\n📱 Bot: +${getBotNum(conn)}\n🔗 ${link}${FOOT}` }, { quoted: mek }); }
      return reply(`*POUNDZ-MD* 😭\n\nI don't know this link\nSupported: TikTok / Facebook / Instagram / YouTube / X / Pinterest${FOOT}`);
    };
    await withTimeout(run(), 45000, 'timeout');
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it timed out (45s). Link may be private.${FOOT}`); }
});
dcmd({ pattern: 'play', alias: ['song', 'mp3', 'ytmp3'], desc: 'Play audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .play Faded\n.play https://youtu.be/xxx${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... finding that banger 🔥${FOOT}`);
    let v;
    if (text.includes('youtube.com') || text.includes('youtu.be')) v = { title: 'YouTube Audio', url: extractUrl(text), channel: 'YouTube', duration: '', views: '', thumbnail: null };
    else v = await getYt(text);
    if (!v?.url) return reply(`*POUNDZ-MD* 😭\n\nNot found. Try another name${FOOT}`);
    if (v.isSearchOnly) return reply(`*POUNDZ-MD* 🔥\n\n🎵 *${clean(v.title)}*\nSearch APIs are down right now.\n🔗 Play here: ${v.url}\n📱 Bot: +${getBotNum(conn)}${FOOT}`);
    const { dl } = await withTimeout(getYtMp3(v.url), 35000, 'mp3 timeout');
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nDownload server down\n🎬 *${v.title}*\n🔗 ${v.url}\nTry again in 1 minute${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*SUGOI! CAUGHT THIS BANGER!* 🔥\n\n🎵 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)} | 👁 ${v.views || 'N/A'}\n💾 ${fmtSize(f.length)}\n📱 Bot: +${getBotNum(conn)}\n👑 Owner: +${getOwnerNum(conn)}\n🔗 ${v.url}${FOOT}`;
    if (f.length > 90 * 1024 * 1024) { await conn.sendMessage(jid, { text: details + `\n\n📥 Download: ${dl}` }, { quoted: mek }); return; }
    await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3`, caption: details }, { quoted: mek });
    await reply(`*POUNDZ-MD* ✅ Done!${FOOT}`);
  } catch (e) { console.log('[POUNDZ] play error:', e.message); reply(`*POUNDZ-MD* 😭\n\nGomen, it failed. Try again${FOOT}`); }
});
dcmd({ pattern: 'video', alias: ['mp4', 'ytv', 'ytmp4'], desc: 'Video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .video Faded${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... searching video 🔥${FOOT}`);
    let v;
    if (text.includes('youtube.com') || text.includes('youtu.be')) v = { title: 'YouTube Video', url: extractUrl(text), channel: 'YouTube', duration: '', views: '', thumbnail: null };
    else v = await getYt(text);
    if (!v?.url) return reply(`*POUNDZ-MD* 😭\n\nNot found${FOOT}`);
    if (v.isSearchOnly) return reply(`*POUNDZ-MD* 🔥\n\n🎬 *${clean(v.title)}*\nSearch APIs down.\n🔗 Watch: ${v.url}\n📱 Bot: +${getBotNum(conn)}${FOOT}`);
    const { dl } = await withTimeout(getYtMp4(v.url), 35000, 'mp4 timeout');
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nVideo link failed\n🎬 *${v.title}*\n🔗 ${v.url}${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS VIDEO!* 🔥\n\n🎬 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)} | 👁 ${v.views || 'N/A'}\n💾 ${fmtSize(f.length)}\n📱 Bot: +${getBotNum(conn)}\n👑 Owner: +${getOwnerNum(conn)}\n🔗 ${v.url}${FOOT}`;
    if (f.length > 90 * 1024 * 1024) { await conn.sendMessage(jid, { text: details + `\n\n📥 Download: ${dl}` }, { quoted: mek }); return; }
    await conn.sendMessage(jid, { video: f, caption: details, fileName: `${clean(v.title)}.mp4` }, { quoted: mek });
    await reply(`*POUNDZ-MD* ✅ Done!${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed. Try again${FOOT}`); }
});
dcmd({ pattern: 'facebook', desc: 'Facebook audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .facebook <link>${FOOT}`);
  try { await reply(`*POUNDZ-MD* 👀\n\nChotto matte... FB audio 🔥${FOOT}`); let url = await withTimeout(dlFacebook(text), 20000, 'fb timeout'); if (!url) return reply(`*POUNDZ-MD* 😭\n\nFB failed. Use clean link, no ?mibextid=${FOOT}`); const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`); await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'Facebook-Audio.mp3' }, { quoted: mek }); } catch { reply(`*POUNDZ-MD* 😭\n\nFB timed out - FB blocks bots. Try clean link.${FOOT}`); }
});
dcmd({ pattern: 'fb', desc: 'Facebook video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .fb <link>${FOOT}`);
  try { await reply(`*POUNDZ-MD* 👀\n\nChotto matte... FB video 🔥${FOOT}`); let url = await withTimeout(dlFacebook(text), 20000, 'fb timeout'); if (!url) return reply(`*POUNDZ-MD* 😭\n\nFB failed. Link must be public. Use clean link: https://www.facebook.com/reel/xxx/ (no ?mibextid=)${FOOT}`); const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`); await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📘 Facebook Video\n💾 ${fmtSize(f.length)}\n📱 Bot: +${getBotNum(conn)}\n🔗 ${cleanFb(text)}${FOOT}` }, { quoted: mek }); } catch { reply(`*POUNDZ-MD* 😭\n\nFB timed out - FB blocks bots. Try TikTok / YT.${FOOT}`); }
});
dcmd({ pattern: 'tiktok', alias: ['ttmp3', 'ttaudio'], desc: 'TikTok audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .tiktok <link>${FOOT}`);
  try { await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... TikTok audio 🔥${FOOT}`); const { audio, data } = await dlTikTok(text); const dl = audio || data.play || null; if (!dl) return reply(`*POUNDZ-MD* 😭\n\nTikTok failed. Link must be public${FOOT}`); const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`); await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'TikTok-Audio.mp3' }, { quoted: mek }); } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});
dcmd({ pattern: 'tt', alias: ['tiktokvideo', 'ttdl'], desc: 'TikTok video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .tt <link>${FOOT}`);
  try { await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... TikTok video 🔥${FOOT}`); const { video, data } = await dlTikTok(text); if (!video) return reply(`*POUNDZ-MD* 😭\n\nTikTok failed${FOOT}`); const f = await buf(video); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`); await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n🎵 *${clean(data.title || 'TikTok Video')}*\n👤 @${data.author?.unique_id || 'Unknown'}\n💾 ${fmtSize(f.length)}\n📱 Bot: +${getBotNum(conn)}\n🔗 ${text}${FOOT}` }, { quoted: mek }); } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});
dcmd({ pattern: 'ig', desc: 'Instagram audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .ig <link>${FOOT}`);
  try { await reply(`*POUNDZ-MD* 👀\n\nChotto matte... IG audio 🔥${FOOT}`); let url = await withTimeout(dlInstagram(text), 20000, 'ig timeout'); if (!url) return reply(`*POUNDZ-MD* 😭\n\nIG failed. Account must be public${FOOT}`); const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`); await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'Instagram-Audio.mp3' }, { quoted: mek }); } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});
dcmd({ pattern: 'insta', desc: 'Instagram video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .insta <link>${FOOT}`);
  try { await reply(`*POUNDZ-MD* 👀\n\nChotto matte... IG video 🔥${FOOT}`); let url = await withTimeout(dlInstagram(text), 20000, 'ig timeout'); if (!url) return reply(`*POUNDZ-MD* 😭\n\nIG failed${FOOT}`); const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`); await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📸 Instagram Video\n💾 ${fmtSize(f.length)}\n📱 Bot: +${getBotNum(conn)}\n🔗 ${text}${FOOT}` }, { quoted: mek }); } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});
// ✅ NEW REAL - YT SEARCH LIST
dcmd({ pattern: 'yts', alias: ['ytsearch'], desc: 'YouTube search - list 5 results', category: 'download' }, async (ctx) => {
  const { reply } = ctx; const q = getText(ctx); if (!q) return reply(`Usage: .yts Faded${FOOT}`);
  try {
    const tries = [`https://api.siputzx.my.id/api/search/youtube?query=${encodeURIComponent(q)}`, `https://api.agatz.xyz/api/ytsearch?message=${encodeURIComponent(q)}`];
    let list = [];
    for (const u of tries) { const d = await getJson(u, 15000); const arr = d?.data || d?.result || []; if (Array.isArray(arr) && arr.length) { list = arr.slice(0, 5); break; } }
    if (!list.length) return reply(`❌ No results for ${q}${FOOT}`);
    reply(`🔍 *YT SEARCH: ${q}*\n\n${list.map((v, i) => `${i + 1}. *${v.title}*\n   👤 ${v.author?.name || v.author || v.channel || 'Unknown'} | ⏱ ${v.duration || ''}\n   🔗 ${v.url}\n   ▶️ .play ${v.url}`).join('\n\n')}${FOOT}`);
  } catch { reply(`❌ Search failed${FOOT}`); }
});
// ✅ NEW REAL - X / TWITTER
dcmd({ pattern: 'x', alias: ['twitter'], desc: 'X / Twitter video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const link = getLink(ctx); const jid = getJid(ctx);
  if (!link || !link.startsWith('http')) return reply(`Usage: .x https://x.com/...${FOOT}`);
  try {
    await reply(`🐦 Downloading X video...${FOOT}`);
    const d = await getJson(`https://api.vreden.my.id/api/twitter?url=${encodeURIComponent(link)}`, 20000);
    const dl = d?.result?.video?.[0]?.url || d?.result?.url || d?.result?.[0]?.url || null;
    if (!dl) return reply(`❌ X failed. Tweet must be public / video tweet${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`❌ File empty${FOOT}`);
    await conn.sendMessage(jid, { video: f, caption: `🐦 *X Video*\n💾 ${fmtSize(f.length)}\n📱 Bot: +${getBotNum(conn)}${FOOT}` }, { quoted: mek });
  } catch { reply(`❌ X failed${FOOT}`); }
});
// ✅ NEW REAL - PINTEREST
dcmd({ pattern: 'pinterest', alias: ['pin'], desc: 'Pinterest image/video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const link = getLink(ctx); const jid = getJid(ctx);
  if (!link || !link.startsWith('http')) return reply(`Usage: .pin https://pin.it/...${FOOT}`);
  try {
    await reply(`📌 Downloading Pinterest...${FOOT}`);
    const d = await getJson(`https://api.vreden.my.id/api/pinterest?url=${encodeURIComponent(link)}`, 20000);
    const dl = d?.result?.url || d?.result?.[0]?.url || null;
    if (!dl) return reply(`❌ Pinterest failed. Pin must be public${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`❌ File empty${FOOT}`);
    if (dl.includes('.mp4')) await conn.sendMessage(jid, { video: f, caption: `📌 *Pinterest Video*${FOOT}` }, { quoted: mek });
    else await conn.sendMessage(jid, { image: f, caption: `📌 *Pinterest Image*${FOOT}` }, { quoted: mek });
  } catch { reply(`❌ Pinterest failed${FOOT}`); }
});
// ✅ NEW REAL - CAPCUT TEMPLATE
dcmd({ pattern: 'capcut', desc: 'CapCut template link', category: 'download' }, async (ctx) => {
  const { reply } = ctx; const link = getLink(ctx);
  if (!link || !link.startsWith('http')) return reply(`Usage: .capcut https://www.capcut.com/t/...${FOOT}`);
  try {
    const d = await getJson(`https://api.vreden.my.id/api/capcut?url=${encodeURIComponent(link)}`, 20000);
    const dl = d?.result?.url || d?.result?.download || null;
    if (!dl) return reply(`❌ CapCut failed. Use public template link${FOOT}`);
    reply(`✂️ *CapCut Template*\n\n📥 Download: ${dl}\n🔗 Original: ${link}${FOOT}`);
  } catch { reply(`❌ CapCut failed${FOOT}`); }
});
// ✅ NEW REAL - MEDIAFIRE
dcmd({ pattern: 'mediafire', alias: ['mf'], desc: 'MediaFire file', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const link = getLink(ctx); const jid = getJid(ctx);
  if (!link || !link.includes('mediafire.com')) return reply(`Usage: .mf https://www.mediafire.com/file/...${FOOT}`);
  try {
    await reply(`📁 Downloading MediaFire...${FOOT}`);
    const d = await getJson(`https://api.vreden.my.id/api/mediafire?url=${encodeURIComponent(link)}`, 20000);
    const dl = d?.result?.link || d?.result?.url || null;
    const name = d?.result?.filename || 'mediafire-file';
    if (!dl) return reply(`❌ MediaFire failed${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`❌ File empty${FOOT}`);
    if (f.length > 90 * 1024 * 1024) return reply(`📁 *MediaFire*\n📄 ${name}\n💾 ${fmtSize(f.length)}\n📥 Download: ${dl}${FOOT}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'application/octet-stream', fileName: clean(name) }, { quoted: mek });
  } catch { reply(`❌ MediaFire failed${FOOT}`); }
});
// ✅ NEW REAL - SPOTIFY
dcmd({ pattern: 'spotify', desc: 'Spotify track - search + link', category: 'download' }, async (ctx) => {
  const { reply } = ctx; const q = getText(ctx); if (!q) return reply(`Usage: .spotify Faded${FOOT}`);
  try {
    const d = await getJson(`https://api.vreden.my.id/api/spotify?query=${encodeURIComponent(q)}`, 20000);
    const t = d?.result?.[0] || d?.result;
    if (!t) return reply(`❌ Spotify not found${FOOT}`);
    reply(`🎵 *Spotify*\n\n🎵 *${t.title || q}*\n👤 ${t.artist || 'Unknown'}\n🔗 ${t.url || t.link || ''}${FOOT}`);
  } catch { reply(`❌ Spotify failed${FOOT}`); }
});
// ✅ NEW REAL - IMAGE / WALLPAPER
dcmd({ pattern: 'image', alias: ['wallpaper'], desc: 'Search image', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const q = getText(ctx); if (!q) return reply(`Usage: .image cat${FOOT}`);
  try {
    const d = await getJson(`https://api.vreden.my.id/api/image?query=${encodeURIComponent(q)}`, 15000);
    const url = d?.result?.[0]?.url || d?.result?.url || null;
    if (!url) return reply(`❌ Image not found${FOOT}`);
    await conn.sendMessage(getJid(ctx), { image: { url }, caption: `🖼️ *${q}*${FOOT}` }, { quoted: mek });
  } catch { reply(`❌ Image failed${FOOT}`); }
});
dcmd({ pattern: 'apk', alias: ['app', 'playstore', 'application', 'apkdl'], desc: 'Download APK via Aptoide - REAL', category: 'download' }, async (ctx) => {
  const { conn, mek, from, reply, text } = ctx;
  try {
    const q = text; if (!q) return reply(`*POUNDZ-MD* ✨\n\nWhich APK do you want, bro? 🤔\n\nUsage:\n.apk WhatsApp\n.apk TikTok\n.apk CapCut${FOOT}`);
    const apiUrl = `http://ws75.aptoide.com/api/7/apps/search/query=${encodeURIComponent(q)}/limit=1`;
    const { data } = await axios.get(apiUrl, { timeout: 20000 });
    if (!data || !data.datalist || !data.datalist.list.length) return reply(`*POUNDZ-MD* 😔\n\nAPK not found for *${q}*, bro. Try another name.${FOOT}`);
    const app = data.datalist.list[0]; const appSize = (app.size / 1048576).toFixed(2);
    let caption = `*╭━━━〔 🦋 APK INFO 🦋 〕━━━┈⊷*\n*┃ 🦋 NAME: ${app.name.toUpperCase()}*\n*┃ 📦 SIZE : ${appSize} MB*\n*┃ 📦 PACK : ${app.package.toUpperCase()}*\n*┃ 📦 VER : ${app.file.vername}*\n*┃ 📱 BOT : +${getBotNum(conn)}*\n*┃ 👑 OWNER : +${getOwnerNum(conn)}*\n*╰━━━━━━━━━━━━━━━┈⊷*${FOOT}`;
    await conn.sendMessage(from, { image: { url: app.icon }, caption }, { quoted: mek });
    await conn.sendMessage(from, { document: { url: app.file.path || app.file.path_alt }, mimetype: 'application/vnd.android.package-archive', fileName: `${app.name.toUpperCase()}.apk` }, { quoted: mek });
    try { await conn.sendMessage(from, { react: { text: '😍', key: mek.key } }); } catch {}
  } catch (err) { console.log('[POUNDZ] APK ERROR:', err.message); reply(`*POUNDZ-MD* 😭\n\n*ERROR:* Try again, bro!${FOOT}`); }
});
dcmd({ pattern: 'tts', desc: 'Text to speech - REAL Google TTS', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const args = ctx.args || []; const lang = args[0] || 'en'; const q = args.slice(1).join(' ') || getText(ctx);
  if (!q || q === lang) return reply(`*POUNDZ-MD* ✨\n\nUsage: .tts en Hello${FOOT}`);
  try { const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(q)}&tl=${lang}&client=tw-ob`; const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); await conn.sendMessage(getJid(ctx), { audio: f, mimetype: 'audio/mp4' }, { quoted: mek }); await reply(`*POUNDZ-MD* ✅ Done!${FOOT}`); } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});
dcmd({ pattern: 'gitclone', desc: 'Github zip - REAL', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.includes('github.com')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .gitclone https://github.com/user/repo${FOOT}`);
  try {
    const m = text.match(/github\.com\/([^\/]+)\/([^\/\s?]+)/); if (!m) return reply(`*POUNDZ-MD* 😭\n\nBad GitHub link${FOOT}`);
    const zip = `https://api.github.com/repos/${m[1]}/${m[2]}/zipball`; const f = await buf(zip); if (!f) return reply(`*POUNDZ-MD* 😭\n\nRepo not found / private${FOOT}`);
    if (f.length > 90 * 1024 * 1024) return reply(`*POUNDZ-MD* 😭\n\nRepo too big (${fmtSize(f.length)})\nDownload: https://github.com/${m[1]}/${m[2]}/archive/refs/heads/main.zip${FOOT}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'application/zip', fileName: `${m[2]}.zip`, caption: `*POUNDZ-MD* ✨\n📦 ${m[1]}/${m[2]}\n💾 ${fmtSize(f.length)}\n📱 Bot: +${getBotNum(conn)}${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});
console.log('[POUNDZ] plugins/download.js loaded - FINAL COMPLETE - 25 DOWNLOADERS - YTS/X/PIN/CAPCUT/MF/SPOTIFY/IMAGE');
