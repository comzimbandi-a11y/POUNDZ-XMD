const axios = require('axios');
const { cmd } = require('../lib/registry');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
const clean = (s) => String(s || 'file').replace(/[\\/:*?"<>|]/g, '').slice(0, 60) || 'file';
const fmtSize = (b) => !b ? 'N/A' : b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1024).toFixed(0) + ' KB';
const fmtDur = (s) => { if (!s) return 'N/A'; s = Number(s); if (isNaN(s)) return String(s); const m = Math.floor(s / 60), sec = Math.floor(s % 60); return `${m}:${String(sec).padStart(2, '0')}`; };
const getText = (ctx) => (ctx.text || (ctx.args ? ctx.args.join(' ').trim() : '') || '').trim();
const extractUrl = (s) => { const m = String(s || '').match(/https?:\/\/[^\s]+/i); return m ? m[0].replace(/[),.]+$/, '') : String(s || '').trim(); };
const getLink = (ctx) => extractUrl(getText(ctx));
const getJid = (ctx) => ctx.from || ctx.mek?.key?.remoteJid;
async function buf(u) { try { const { data } = await axios.get(u, { responseType: 'arraybuffer', timeout: 120000, headers: { 'User-Agent': 'Mozilla/5.0' } }); return Buffer.from(data); } catch { return null; } }
async function getJson(u, timeout = 20000) { try { const { data } = await axios.get(u, { timeout, headers: { 'User-Agent': 'Mozilla/5.0' } }); return data; } catch { return null; } }
async function getYt(q) {
  let d = await getJson(`https://api.vreden.my.id/api/ytsearch?query=${encodeURIComponent(q)}`);
  let v = d?.result?.[0] || d?.data?.[0] || null;
  if (v) return { title: v.title, url: v.url || v.link, channel: v.channel || v.author?.name || v.author || 'Unknown', duration: v.duration?.timestamp || v.duration || v.length, views: v.views || v.viewCount || '', thumbnail: v.thumbnail || v.thumb || v.image };
  d = await getJson(`https://apis.davidcyriltech.my.id/search/youtube?query=${encodeURIComponent(q)}`);
  v = d?.result?.[0] || null;
  if (v) return { title: v.title, url: v.url, channel: v.author || 'Unknown', duration: v.duration, views: v.views || '', thumbnail: v.thumbnail };
  return null;
}
async function getYtMp3(url) {
  let d = await getJson(`https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(url)}`, 40000);
  let dl = d?.result?.download?.url || d?.result?.url || d?.result?.downloadUrl || null;
  if (dl) return { dl };
  d = await getJson(`https://apis.davidcyriltech.my.id/download/ytmp3?url=${encodeURIComponent(url)}`, 40000);
  dl = d?.result?.download_url || d?.result?.url || null;
  if (dl) return { dl };
  return { dl: null };
}
async function getYtMp4(url) {
  let d = await getJson(`https://api.vreden.my.id/api/ytmp4?url=${encodeURIComponent(url)}`, 40000);
  let dl = d?.result?.download?.url || d?.result?.url || d?.result?.downloadUrl || null;
  if (dl) return { dl };
  d = await getJson(`https://apis.davidcyriltech.my.id/download/ytmp4?url=${encodeURIComponent(url)}`, 40000);
  dl = d?.result?.download_url || d?.result?.url || null;
  if (dl) return { dl };
  return { dl: null };
}
async function dlTikTok(url) {
  const a = await getJson(`https://tikwm.com/api/?url=${encodeURIComponent(url)}`, 25000);
  const data = a?.data || {};
  return { video: data.play || data.wmplay || null, audio: data.music || null, data };
}
async function dlFacebook(url) {
  let d = await getJson(`https://api.vreden.my.id/api/fbdownload?url=${encodeURIComponent(url)}`, 25000);
  let dl = d?.result?.[0]?.url || d?.result?.url || null;
  if (!dl) { d = await getJson(`https://apis.davidcyriltech.my.id/download/facebook?url=${encodeURIComponent(url)}`, 25000); dl = d?.result?.download_url || d?.result?.url || null; }
  return dl;
}
async function dlInstagram(url) {
  let d = await getJson(`https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(url)}`, 25000);
  let dl = d?.result?.[0]?.url || d?.result?.url || null;
  if (!dl) { d = await getJson(`https://apis.davidcyriltech.my.id/download/instagram?url=${encodeURIComponent(url)}`, 25000); dl = d?.result?.download_url || d?.result?.url || null; }
  return dl;
}

// 0. DL - UNIVERSAL
cmd({ pattern: 'dl', alias: ['download', 'dlall'], desc: 'Universal downloader - any link', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const link = getLink(ctx); const jid = getJid(ctx);
  if (!link || !link.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop a link, senpai\nUsage: .dl <tiktok / fb / ig / youtube link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... detecting link 🔥\n🔗 ${link}${FOOT}`);
    const l = link.toLowerCase();
    if (l.includes('tiktok.com') || l.includes('vm.tiktok') || l.includes('vt.tiktok')) {
      const { video, data } = await dlTikTok(link);
      if (!video) return reply(`*POUNDZ-MD* 😭\n\nTikTok failed. Link must be public${FOOT}`);
      const f = await buf(video); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
      return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n🎵 *${clean(data.title || 'TikTok Video')}*\n👤 @${data.author?.unique_id || 'Unknown'}\n🔗 ${link}${FOOT}` }, { quoted: mek });
    }
    if (l.includes('facebook.com') || l.includes('fb.watch') || l.includes('fb.gg')) {
      const dl = await dlFacebook(link);
      if (!dl) return reply(`*POUNDZ-MD* 😭\n\nFB failed. Link must be public${FOOT}`);
      const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
      return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📘 Facebook Video\n💾 ${fmtSize(f.length)}\n🔗 ${link}${FOOT}` }, { quoted: mek });
    }
    if (l.includes('instagram.com') || l.includes('instagr.am')) {
      const dl = await dlInstagram(link);
      if (!dl) return reply(`*POUNDZ-MD* 😭\n\nIG failed. Account must be public${FOOT}`);
      const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
      return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📸 Instagram Video\n💾 ${fmtSize(f.length)}\n🔗 ${link}${FOOT}` }, { quoted: mek });
    }
    if (l.includes('youtube.com') || l.includes('youtu.be')) {
      const { dl } = await getYtMp4(link);
      if (!dl) return reply(`*POUNDZ-MD* 😭\n\nYT link failed${FOOT}`);
      const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
      return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n🎬 YouTube Video\n💾 ${fmtSize(f.length)}\n🔗 ${link}${FOOT}` }, { quoted: mek });
    }
    return reply(`*POUNDZ-MD* 😭\n\nNani?! I don't know this link\nSupported: TikTok / Facebook / Instagram / YouTube${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 1. PLAY - accepts YT LINK
cmd({ pattern: 'play', alias: ['song', 'mp3', 'ytmp3'], desc: 'Play audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Give me a song name or YT link\nUsage: .play Faded\n.play https://youtu.be/xxx${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte, senpai... let me find that banger for you 🔥${FOOT}`);
    let v;
    if (text.includes('youtube.com') || text.includes('youtu.be')) v = { title: 'YouTube Audio', url: extractUrl(text), channel: 'YouTube', duration: '', views: '', thumbnail: null };
    else v = await getYt(text);
    if (!v?.url) return reply(`*POUNDZ-MD* 😭\n\nNani?! Not found, senpai. Try another name${FOOT}`);
    const { dl } = await getYtMp3(v.url);
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nYamete... link failed\n🎬 *${v.title}*\n🔗 ${v.url}\nTry again in 1 minute, ne?${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty, baka!${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*SUGOI! CAUGHT THIS BANGER!* 🔥\n\n🎵 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)} | 👁 ${v.views || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${v.url}\n\nArigato, senpai! Enjoy it 😤🎶${FOOT}`;
    if (f.length > 90 * 1024 * 1024) { await conn.sendMessage(jid, { text: details + `\n\n📥 Download: ${dl}` }, { quoted: mek }); return; }
    if (v.thumbnail) { const thumb = await buf(v.thumbnail); if (thumb) await conn.sendMessage(jid, { image: thumb, caption: details }, { quoted: mek }); else await conn.sendMessage(jid, { text: details }, { quoted: mek }); }
    else await conn.sendMessage(jid, { text: details }, { quoted: mek });
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3`, caption: details }, { quoted: mek });
    await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3` }, { quoted: mek });
    await reply(`*POUNDZ-MD* ✅✨\n\nDone, senpai! Sugoi banger 😤${FOOT}`);
  } catch (e) { console.log('[POUNDZ] play error:', e.message); reply(`*POUNDZ-MD* 😭\n\nGomen, senpai... it failed. Try again${FOOT}`); }
});

// 2. VIDEO - accepts YT LINK
cmd({ pattern: 'video', alias: ['mp4', 'ytv', 'ytmp4'], desc: 'Video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Give me a video name or YT link\nUsage: .video Faded${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte, senpai... searching video 🔥${FOOT}`);
    let v;
    if (text.includes('youtube.com') || text.includes('youtu.be')) v = { title: 'YouTube Video', url: extractUrl(text), channel: 'YouTube', duration: '', views: '', thumbnail: null };
    else v = await getYt(text);
    if (!v?.url) return reply(`*POUNDZ-MD* 😭\n\nNani?! Not found${FOOT}`);
    const { dl } = await getYtMp4(v.url);
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nVideo link failed\n🎬 *${v.title}*\n🔗 ${v.url}${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty, baka!${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS VIDEO!* 🔥\n\n🎬 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)} | 👁 ${v.views || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${v.url}\n\nKawaii video, ne? 😤${FOOT}`;
    if (f.length > 90 * 1024 * 1024) { await conn.sendMessage(jid, { text: details + `\n\n📥 Download: ${dl}` }, { quoted: mek }); return; }
    if (v.thumbnail) { const thumb = await buf(v.thumbnail); if (thumb) await conn.sendMessage(jid, { image: thumb, caption: details }, { quoted: mek }); else await conn.sendMessage(jid, { text: details }, { quoted: mek }); }
    else await conn.sendMessage(jid, { text: details }, { quoted: mek });
    await conn.sendMessage(jid, { video: f, caption: details, fileName: `${clean(v.title)}.mp4` }, { quoted: mek });
    await reply(`*POUNDZ-MD* ✅✨\n\nDone, senpai!${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed. Try again${FOOT}`); }
});

// 3. FACEBOOK AUDIO - LINK EXTRACT
cmd({ pattern: 'facebook', desc: 'Facebook audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link, senpai\nUsage: .facebook <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... downloading FB audio 🔥${FOOT}`);
    let url = await dlFacebook(text);
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nNani?! FB failed. Link must be public, senpai${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: 'Facebook-Audio.mp3', caption: `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS FB AUDIO!* 🔥\n\n📘 Facebook Audio\n💾 ${fmtSize(f.length)}\n🔗 ${text}${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 4. FB VIDEO - LINK EXTRACT
cmd({ pattern: 'fb', desc: 'Facebook video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link\nUsage: .fb <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... FB video loading 🔥${FOOT}`);
    let url = await dlFacebook(text);
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nNani?! FB failed. Link must be public${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS FB VIDEO!* 🔥\n\n📘 Facebook Video\n💾 ${fmtSize(f.length)}\n🔗 ${text}\n\nSugoi catch 😤${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 5. TIKTOK AUDIO - LINK EXTRACT
cmd({ pattern: 'tiktok', alias: ['ttmp3', 'ttaudio'], desc: 'TikTok audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link, senpai\nUsage: .tiktok <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... let me jack that TikTok audio 🔥${FOOT}`);
    const { audio, data } = await dlTikTok(text);
    const dl = audio || data.play || null;
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nNani?! TikTok failed. Link must be public${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS TIKTOK AUDIO!* 🔥\n\n🎵 *${clean(data.title || 'TikTok Audio')}*\n👤 @${data.author?.unique_id || data.author?.nickname || 'Unknown'}\n❤️ ${data.digg_count || 'N/A'} | 💬 ${data.comment_count || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${text}\n\nBaka, you thought it could hide? 😂✨${FOOT}`;
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: 'TikTok-Audio.mp3', caption: details }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 6. TT VIDEO - LINK EXTRACT
cmd({ pattern: 'tt', alias: ['tiktokvideo', 'ttdl'], desc: 'TikTok video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link\nUsage: .tt <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... TikTok video loading 🔥${FOOT}`);
    const { video, data } = await dlTikTok(text);
    if (!video) return reply(`*POUNDZ-MD* 😭\n\nNani?! TikTok failed${FOOT}`);
    const f = await buf(video); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS TIKTOK VIDEO!* 🔥\n\n🎵 *${clean(data.title || 'TikTok Video')}*\n👤 @${data.author?.unique_id || data.author?.nickname || 'Unknown'}\n❤️ ${data.digg_count || 'N/A'} | ▶️ ${data.play_count || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${text}${FOOT}`;
    await conn.sendMessage(jid, { video: f, caption: details }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 7. IG AUDIO - LINK EXTRACT
cmd({ pattern: 'ig', desc: 'Instagram audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link\nUsage: .ig <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... IG audio 🔥${FOOT}`);
    let url = await dlInstagram(text);
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nNani?! IG failed. Account must be public${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: 'Instagram-Audio.mp3', caption: `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS IG AUDIO!* 🔥\n\n📸 Instagram Audio\n💾 ${fmtSize(f.length)}\n🔗 ${text}${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 8. INSTA VIDEO - LINK EXTRACT
cmd({ pattern: 'insta', desc: 'Instagram video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link\nUsage: .insta <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... IG video 🔥${FOOT}`);
    let url = await dlInstagram(text);
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nNani?! IG failed${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS IG VIDEO!* 🔥\n\n📸 Instagram Video\n💾 ${fmtSize(f.length)}\n🔗 ${text}\n\nKawaii, ne? ✨${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 9. APK
cmd({ pattern: 'apk', desc: 'APK details', category: 'download' }, async (ctx) => {
  const { reply } = ctx; const text = getText(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Give me app name\nUsage: .apk whatsapp${FOOT}`);
  try {
    const d = await getJson(`https://api.vreden.my.id/api/apk?query=${encodeURIComponent(text)}`);
    const r = d?.result || null; if (!r) return reply(`*POUNDZ-MD* 😭\n\nNani?! Not found, senpai${FOOT}`);
    reply(`*POUNDZ-MD* ✨\n📱 *${r.name || text}*\n📦 Version: ${r.version || 'N/A'}\n💾 Size: ${r.size || 'N/A'}\n⭐ Rating: ${r.rating || 'N/A'}\n📝 ${r.description ? r.description.slice(0, 200) : ''}\n\n🔗 Download: ${r.download || r.url || ''}\nUse .apkdl ${text} for file, ne?${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 10. APKDL
cmd({ pattern: 'apkdl', desc: 'APK file', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .apkdl whatsapp${FOOT}`);
  try {
    const d = await getJson(`https://api.vreden.my.id/api/apk?query=${encodeURIComponent(text)}`);
    const r = d?.result || null; const dl = r?.download || r?.url || null; if (!dl) return reply(`*POUNDZ-MD* 😭\n\nNo file found. Use .apk ${text}${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty. Use .apk ${text}${FOOT}`);
    if (f.length > 90 * 1024 * 1024) return reply(`*POUNDZ-MD* 😭\n\nFile too big (${fmtSize(f.length)}), senpai\nLink: ${dl}${FOOT}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'application/vnd.android.package-archive', fileName: `${r.name || text}.apk`, caption: `*POUNDZ-MD* ✨\n📱 *${r.name || text}*\n📦 Version ${r.version || ''} | 💾 ${fmtSize(f.length)}\n\nSugoi! Enjoy, senpai 😤${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nFile too big. Use .apk ${text}${FOOT}`); }
});

// 11. TTS
cmd({ pattern: 'tts', desc: 'Text to speech', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const args = ctx.args || []; const lang = args[0] || 'en'; const q = args.slice(1).join(' ') || getText(ctx);
  if (!q || q === lang) return reply(`*POUNDZ-MD* ✨\n\nUsage: .tts en Hello, senpai${FOOT}`);
  try {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(q)}&tl=${lang}&client=tw-ob`;
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`);
    await conn.sendMessage(getJid(ctx), { audio: f, mimetype: 'audio/mp4' }, { quoted: mek });
    await reply(`*POUNDZ-MD* ✅ Done, senpai!${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 12. GITCLONE - COMPLETE, NOT CUT ✅
cmd({ pattern: 'gitclone', desc: 'Github zip', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .gitclone https://github.com/user/repo${FOOT}`);
  try {
    const c = text.replace(/\/$/, '').replace(/\.git$/, '');
    const m = c.match(/github\.com\/([^\/]+)\/([^\/\s]+)/i);
    if (!m) return reply(`*POUNDZ-MD* 😭\n\nInvalid GitHub link, senpai\nExample: .gitclone https://github.com/user/repo${FOOT}`);
    const user = m[1], repo = m[2];
    const zipUrl = `https://api.github.com/repos/${user}/${repo}/zipball`;
    const f = await buf(zipUrl);
    if (!f) return reply(`*POUNDZ-MD* 😭\n\nRepo not found or private, senpai\n🔗 ${text}${FOOT}`);
    if (f.length > 90 * 1024 * 1024) return reply(`*POUNDZ-MD* ✨\n\nRepo too big (${fmtSize(f.length)})\nDownload here:\nhttps://github.com/${user}/${repo}/archive/refs/heads/main.zip${FOOT}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'application/zip', fileName: `${repo}.zip`, caption: `*POUNDZ-MD* ✨\n💻 *${user}/${repo}*\n💾 ${fmtSize(f.length)}\n🔗 ${text}\n\nSugoi! Cloned 😤${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed. Repo must be public${FOOT}`); }
});

console.log('[POUNDZ] plugins/download.js loaded - 13 downloads - DL UNIVERSAL + LINK EXTRACT - NO SURAH/MOVIE/YTS/PINDL');
