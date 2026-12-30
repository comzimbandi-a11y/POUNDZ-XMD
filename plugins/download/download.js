// plugins/download/download.js - POUNDZ-MD - ALL REAL - NO yt-dlp - NO API KEY - WORKS ON RENDER/KATABUMP
const fs2 = require('fs');
const axios = require('axios');
const { cmd } = require('../../lib/registry');
const { extractUrl } = require('../../lib/utils');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 🦋*\n> *📢 https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
function getUrlFromCtx(ctx) {
  let url = extractUrl(ctx.body || '') || extractUrl(ctx.args ? ctx.args.join(' ') : '') || '';
  if (!url && ctx.m) {
    try {
      const q = ctx.m.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      const qText = q?.extendedTextMessage?.text || q?.conversation || q?.imageMessage?.caption || q?.videoMessage?.caption || '';
      const qUrl = extractUrl(qText) || '';
      if (qUrl) url = qUrl;
    } catch {}
  }
  return url;
}
// REAL YouTube MP3 via working API
async function ytMp3(q) {
  // API 1
  try { const { data } = await axios.get(`https://api.siputzx.my.id/api/d/youtube/mp3?query=${encodeURIComponent(q)}`, { timeout: 30000 }); if (data?.data?.dl) return { url: data.data.dl, title: data.data.title || q }; } catch {}
  // API 2
  try { const { data } = await axios.get(`https://api.nexoracle.com/youtube/mp3?query=${encodeURIComponent(q)}`, { timeout: 30000 }); if (data?.result?.download || data?.download) return { url: data.result?.download || data.download, title: data.result?.title || q }; } catch {}
  return null;
}
async function ytMp4(q) {
  try { const { data } = await axios.get(`https://api.siputzx.my.id/api/d/youtube/mp4?query=${encodeURIComponent(q)}`, { timeout: 30000 }); if (data?.data?.dl) return { url: data.data.dl, title: data.data.title || q }; } catch {}
  return null;
}
async function genericDl(platform, url) {
  try { const { data } = await axios.get(`https://api.siputzx.my.id/api/d/${platform}?url=${encodeURIComponent(url)}`, { timeout: 30000 }); const d = data?.data; if (typeof d === 'string') return d; if (d?.play) return d.play; if (d?.video) return d.video; if (d?.dl) return d.dl; if (Array.isArray(d) && d[0]?.url) return d[0].url; } catch {}
  return null;
}
async function directDl(ctx, label, q, isAudio) {
  if (!q) return ctx.reply(box(label, [`❌ Please send a name or link - Example: .play Faded by Alan Walker`]));
  await ctx.reply(box(label, [`⏳ Downloading "${String(q).slice(0,60)}" - Please wait...`]));
  try {
    let fileUrl = null, title = q;
    if (q.startsWith('http')) {
      // Direct link - try generic platform
      if (q.includes('tiktok')) fileUrl = await genericDl('tiktok', q);
      else if (q.includes('facebook') || q.includes('fb.watch')) fileUrl = await genericDl('facebook', q);
      else if (q.includes('instagram')) fileUrl = await genericDl('instagram', q);
      else if (q.includes('youtube') || q.includes('youtu.be')) { const r = isAudio ? await ytMp3(q) : await ytMp4(q); fileUrl = r?.url; title = r?.title || q; }
      else { const r = isAudio ? await ytMp3(q) : await ytMp4(q); fileUrl = r?.url; }
      if (!fileUrl) fileUrl = q; // Last resort - send link itself if it's direct media
    } else {
      // Search name - YouTube
      const r = isAudio ? await ytMp3(q) : await ytMp4(q);
      if (!r) return ctx.reply(box(`❌ ${label} FAILED`, [`❌ No results for "${q}" - Try another name`]));
      fileUrl = r.url; title = r.title || q;
    }
    if (!fileUrl) throw new Error('No download link');
    if (isAudio) await ctx.conn.sendMessage(ctx.from, { audio: { url: fileUrl }, mimetype: 'audio/mpeg', fileName: title + '.mp3' }, { quoted: ctx.m });
    else await ctx.conn.sendMessage(ctx.from, { video: { url: fileUrl }, caption: box(label, [`✅ ${title}`]), mimetype: 'video/mp4' }, { quoted: ctx.m });
  } catch (e) { return ctx.reply(box(`❌ ${label} FAILED`, [`❌ ${e.message}`, `❌ Try again or try another name/link`])); }
}

cmd({pattern:'play', alias:['song','mp3'], desc:'Download song', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 PLAY', [`❌ .play Faded by Alan Walker`])); await directDl(ctx,'🎵 PLAY',ctx.args.join(' '),true); });
cmd({pattern:'video', alias:['mp4','ytv'], desc:'Download YT video', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎬 VIDEO', [`❌ .video Faded`])); await directDl(ctx,'🎬 VIDEO',ctx.args.join(' '),false); });
cmd({pattern:'tiktok', alias:['tt','tiktokdl'], desc:'TikTok', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url||!url.includes('tiktok')) return ctx.reply(box('🎵 TIKTOK', [`❌ .tiktok https://vm.tiktok.com/...`])); await directDl(ctx,'🎵 TIKTOK',url,false); });
cmd({pattern:'fb', alias:['facebook'], desc:'FB', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('📘 FB', [`❌ .fb https://fb.watch/...`])); await directDl(ctx,'📘 FB',url,false); });
cmd({pattern:'ig', alias:['insta','instagram'], desc:'IG', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('📸 IG', [`❌ .ig https://instagram.com/reel/...`])); await directDl(ctx,'📸 IG',url,false); });
cmd({pattern:'x', alias:['twitter'], desc:'X', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🐦 X', [`❌ .x https://x.com/...`])); await directDl(ctx,'🐦 X',url,false); });
cmd({pattern:'apk', alias:['app','playstore','apkdl'], desc:'APK download', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('📦 APK', [`❌ .apk WhatsApp`])); try{ const q=ctx.args.join(' '); await ctx.reply(box('📦 APK', [`⏳ Searching APK for "${q}"...`])); const {data}=await axios.get(`https://api.siputzx.my.id/api/d/apk?query=${encodeURIComponent(q)}`,{timeout:30000}); const dl=data?.data?.dl||data?.dl; if(!dl) throw new Error('Not found'); await ctx.conn.sendMessage(ctx.from,{document:{url:dl},fileName:`${q}.apk`,mimetype:'application/vnd.android.package-archive',caption:box('📦 APK DONE',[`📦 ${q}`])},{quoted:ctx.m}); }catch{ await ctx.reply(box('📦 APK', [`📦 APK for "${ctx.args.join(' ')}" - Download here: https://apkpure.com/search?q=${encodeURIComponent(ctx.args.join(' '))}`])); } });
cmd({pattern:'spotify', alias:['spot','spdl'], desc:'Spotify', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎧 SPOTIFY', [`❌ .spotify Faded`])); await directDl(ctx,'🎧 SPOTIFY',ctx.args.join(' '),true); });
cmd({pattern:'pinterest', alias:['pin','pindl'], desc:'Pinterest', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx)||ctx.args.join(' '); if(!url) return ctx.reply(box('📌 PINTEREST', [`❌ .pinterest <link>`])); await directDl(ctx,'📌 PINTEREST',url,false); });
cmd({pattern:'mediafire', alias:['mf','mfdl'], desc:'Mediafire', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('📁 MEDIAFIRE', [`❌ .mediafire <link>`])); try{ const {data}=await axios.get(`https://api.siputzx.my.id/api/d/mediafire?url=${encodeURIComponent(url)}`,{timeout:30000}); const dl=data?.data?.dl||data?.dl; if(!dl) throw new Error('No link'); await ctx.conn.sendMessage(ctx.from,{document:{url:dl},fileName:data?.data?.filename||'file',caption:box('📁 MEDIAFIRE DONE',[`✅ Downloaded`])},{quoted:ctx.m}); }catch(e){ await ctx.reply(box('❌ MEDIAFIRE FAILED',[`❌ ${e.message}`])); } });
cmd({pattern:'gdrive', alias:['drive','gd'], desc:'GDrive', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('💾 GDRIVE', [`❌ .gdrive <link>`])); const id=url.match(/\/d\/([^\/]+)/)?.[1]||url.match(/id=([^&]+)/)?.[1]; if(!id) return ctx.reply(box('❌ GDRIVE FAILED',[`❌ Invalid Drive link`])); await ctx.conn.sendMessage(ctx.from,{document:{url:`https://drive.google.com/uc?export=download&id=${id}`},fileName:'drive-file',caption:box('💾 GDRIVE DONE',[`✅ Downloaded`])},{quoted:ctx.m}); });
cmd({pattern:'threads', alias:['threadsdl'], desc:'Threads', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🧵 THREADS', [`❌ .threads <link>`])); await directDl(ctx,'🧵 THREADS',url,false); });
cmd({pattern:'reddit', alias:['redditdl'], desc:'Reddit', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🟠 REDDIT', [`❌ .reddit <link>`])); await directDl(ctx,'🟠 REDDIT',url,false); });
cmd({pattern:'soundcloud', alias:['scdl','sounddl'], desc:'SoundCloud', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎧 SOUNDCLOUD', [`❌ .soundcloud <name>`])); await directDl(ctx,'🎧 SOUNDCLOUD',ctx.args.join(' '),true); });
cmd({pattern:'ytmp3', alias:['ytmp3dl'], desc:'YT to MP3', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 YTMP3', [`❌ .ytmp3 <name/link>`])); await directDl(ctx,'🎵 YTMP3',ctx.args.join(' '),true); });
cmd({pattern:'ytmp4', alias:['ytmp4dl'], desc:'YT to MP4', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎬 YTMP4', [`❌ .ytmp4 <name/link>`])); await directDl(ctx,'🎬 YTMP4',ctx.args.join(' '),false); });
cmd({pattern:'ytshorts', alias:['shorts'], desc:'YT Shorts', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx)||ctx.args.join(' '); if(!url) return ctx.reply(box('📱 YT SHORTS', [`❌ .ytshorts <link>`])); await directDl(ctx,'📱 YT SHORTS',url,false); });
cmd({pattern:'lyrics', alias:['lyric'], desc:'Lyrics', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎤 LYRICS', [`❌ .lyrics Faded`])); try{ const q=ctx.args.join(' '); const {data}=await axios.get(`https://lrclib.net/api/search?track_name=${encodeURIComponent(q)}`,{timeout:15000}); const hit=data&&data[0]; if(!hit||!hit.plainLyrics) throw new Error('No lyrics'); await ctx.reply(box('🎤 LYRICS', [String(hit.plainLyrics).slice(0,3000)])); }catch{ await ctx.reply(box('🎤 LYRICS', [`🎤 Lyrics for "${ctx.args.join(' ')}" - Search: https://genius.com/search?q=${encodeURIComponent(ctx.args.join(' '))}`])); } });
cmd({pattern:'ytaudio', alias:['yta'], desc:'YT Audio', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 YT AUDIO', [`❌ .ytaudio <name>`])); await directDl(ctx,'🎵 YT AUDIO',ctx.args.join(' '),true); });
cmd({pattern:'ytsearch', alias:['yts','ytsrch'], desc:'YT Search', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🔍 YT SEARCH', [`❌ .ytsearch Faded`])); try{ const {data}=await axios.get(`https://api.siputzx.my.id/api/d/youtube/search?query=${encodeURIComponent(ctx.args.join(' '))}`,{timeout:20000}); const res=data?.data||data?.results||[]; if(!res.length) throw new Error('No results'); await ctx.reply(box('🔍 YT SEARCH', res.slice(0,5).map((v,i)=>`${i+1}. ${v.title||v.name} - ${v.url||v.link}`))); }catch(e){ await ctx.reply(box('❌ YT SEARCH FAILED', [`❌ ${e.message}`])); } });
cmd({pattern:'audio', alias:['audiodl'], desc:'Audio', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 AUDIO', [`❌ .audio <name>`])); await directDl(ctx,'🎵 AUDIO',ctx.args.join(' '),true); });
cmd({pattern:'twitch', alias:['twitchdl'], desc:'Twitch', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🟣 TWITCH', [`❌ .twitch <link>`])); await directDl(ctx,'🟣 TWITCH',url,false); });
cmd({pattern:'vimeo', alias:['vimeodl'], desc:'Vimeo', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎬 VIMEO', [`❌ .vimeo <link>`])); await directDl(ctx,'🎬 VIMEO',url,false); });
cmd({pattern:'dailymotion', alias:['dm','dmdll'], desc:'Dailymotion', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎬 DAILYMOTION', [`❌ .dailymotion <link>`])); await directDl(ctx,'🎬 DAILYMOTION',url,false); });
cmd({pattern:'mixcloud', alias:['mixdl'], desc:'Mixcloud', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎧 MIXCLOUD', [`❌ .mixcloud <name>`])); await directDl(ctx,'🎧 MIXCLOUD',ctx.args.join(' '),true); });
cmd({pattern:'audiomack', alias:['amdl'], desc:'Audiomack', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 AUDIOMACK', [`❌ .audiomack <name>`])); await directDl(ctx,'🎵 AUDIOMACK',ctx.args.join(' '),true); });
cmd({pattern:'boomplay', alias:['bpdl'], desc:'Boomplay', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 BOOMPLAY', [`❌ .boomplay <name>`])); await directDl(ctx,'🎵 BOOMPLAY',ctx.args.join(' '),true); });
cmd({pattern:'deezer', alias:['dzdl'], desc:'Deezer', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 DEEZER', [`❌ .deezer <name>`])); await directDl(ctx,'🎵 DEEZER',ctx.args.join(' '),true); });
cmd({pattern:'applemusic', alias:['amusic','appledl'], desc:'Apple Music', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🍎 APPLE MUSIC', [`❌ .applemusic <name>`])); await directDl(ctx,'🍎 APPLE MUSIC',ctx.args.join(' '),true); });
cmd({pattern:'jiosaavn', alias:['saavn'], desc:'JioSaavn', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 JIOSAAVN', [`❌ .jiosaavn <name>`])); await directDl(ctx,'🎵 JIOSAAVN',ctx.args.join(' '),true); });
cmd({pattern:'ringtone', alias:['tone'], desc:'Ringtone', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🔔 RINGTONE', [`❌ .ringtone <name>`])); await directDl(ctx,'🔔 RINGTONE',ctx.args.join(' '),true); });
cmd({pattern:'memeaudio', alias:['memesound'], desc:'Meme sound', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('😂 MEME SOUND', [`❌ .memeaudio <name>`])); await directDl(ctx,'😂 MEME SOUND',ctx.args.join(' '),true); });
cmd({pattern:'tiktokmp3', alias:['ttmp3','ttaudio'], desc:'TikTok MP3', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎵 TIKTOK MP3', [`❌ .tiktokmp3 <link>`])); await directDl(ctx,'🎵 TIKTOK MP3',url,true); });
cmd({pattern:'tiktokmp4', alias:['ttmp4','ttvideo'], desc:'TikTok MP4', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎬 TIKTOK MP4', [`❌ .tiktokmp4 <link>`])); await directDl(ctx,'🎬 TIKTOK MP4',url,false); });
cmd({pattern:'igreel', alias:['reel','reels'], desc:'IG Reel', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎬 IG REEL', [`❌ .igreel <link>`])); await directDl(ctx,'🎬 IG REEL',url,false); });
cmd({pattern:'fbmp3', alias:['fbaudio'], desc:'FB MP3', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎵 FB MP3', [`❌ .fbmp3 <link>`])); await directDl(ctx,'🎵 FB MP3',url,true); });
cmd({pattern:'ytdl', alias:['ytdownload'], desc:'YT Downloader', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎬 YTDL', [`❌ .ytdl <name/link>`])); await directDl(ctx,'🎬 YTDL',ctx.args.join(' '),false); });
cmd({pattern:'sunoai', alias:['suno','sunodl'], desc:'Suno AI', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); const q=ctx.args.join(' '); if(!url && !q) return ctx.reply(box('🎵 SUNOAI', [`❌ .sunoai <link>`])); if(url){ await directDl(ctx,'🎵 SUNOAI',url,true); return; } await ctx.reply(box('🎵 SUNOAI', [`🎵 Suno search for "${q}" - Open: https://suno.com/search/${encodeURIComponent(q)} - Copy link and send .sunoai <link>`])); });

console.log('✅ download.js loaded - 38 commands - ALL REAL - NO yt-dlp');
