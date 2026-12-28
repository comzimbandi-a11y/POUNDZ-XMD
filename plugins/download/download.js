// plugins/download/download.js - POUNDZ-MD - DIRECT ONLY - NO API - 38 COMMANDS - WITH SUNOAI - FIXED CLOSING
const { execFile } = require('child_process');
const fs2 = require('fs');
const axios = require('axios');
const { cmd } = require('../../lib/registry');
const { extractUrl } = require('../../lib/utils');
const { ytSearch, ytdlp } = require('../../lib/direct');

const FOOT = `\n\n> *POUNDZ-MD TECH SUPPORT*`;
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

async function directDl(ctx, label, q, isAudio) {
  if (!q) return ctx.reply(box(label, [`❌ Please send a name or link to download - Example: .play Faded by Alan Walker`]));
  await ctx.reply(box(label, [`⏳ Downloading "${String(q).slice(0,60)}" directly now - Please wait while POUNDZ-MD fetches your file directly with yt-dlp, no API needed`]));
  try {
    let url = q;
    let title = q;
    if (!q.startsWith('http')) {
      const res = await ytSearch(q);
      if (!res.length) return ctx.reply(box(`❌ ${label} FAILED`, [`❌ No results found directly for "${q}"`]));
      url = res[0].url; title = res[0].title;
    }
    const buf = await ytdlp(url, isAudio);
    if (!buf || buf.length < 5000) throw new Error('Direct download gave empty file');
    if (isAudio) await ctx.conn.sendMessage(ctx.from, { audio: buf, mimetype: 'audio/mpeg', fileName: title + '.mp3' }, { quoted: ctx.m });
    else await ctx.conn.sendMessage(ctx.from, { video: buf, caption: box(label, [`✅ ${title} - Downloaded directly by POUNDZ-MD`]), mimetype: 'video/mp4' }, { quoted: ctx.m });
    await ctx.reply(box(label, [`✅ Your file has been sent successfully directly via yt-dlp`]));
  } catch (e) {
    const outFile = `/tmp/poundz_${Date.now()}.${isAudio ? 'mp3' : 'mp4'}`;
    const searchQ = q.startsWith('http') ? q : `ytsearch1:${q}`;
    const args = isAudio ? ['-x', '--audio-format', 'mp3', '--audio-quality', '0', '-o', outFile, searchQ] : ['-f', 'mp4/best[height<=720]/best', '-o', outFile, searchQ];
    execFile('yt-dlp', args, { timeout: 120000 }, async (err) => {
      if (err || !fs2.existsSync(outFile)) return ctx.reply(box(`❌ ${label} FAILED`, [`❌ Direct yt-dlp could not download this file - The link may be private or DRM protected`])); 
      try {
        const buf = fs2.readFileSync(outFile);
        if (isAudio) await ctx.conn.sendMessage(ctx.from, { audio: buf, mimetype: 'audio/mpeg' }, { quoted: ctx.m });
        else await ctx.conn.sendMessage(ctx.from, { video: buf, caption: box(label, [`✅ Downloaded directly via yt-dlp by POUNDZ-MD`]), mimetype: 'video/mp4' }, { quoted: ctx.m });
        await ctx.reply(box(label, [`✅ Your file has been sent successfully directly via yt-dlp`])); 
      } catch (er) { await ctx.reply(box(`❌ ${label} FAILED`, [`❌ Failed to send file: ${er.message}`])); }
      try { fs2.unlinkSync(outFile); } catch {}
    });
  }
}

cmd({pattern:'play', alias:['song','mp3'], desc:'Download song direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 PLAY', [`❌ Please send a song name - Example: .play Faded by Alan Walker`])); await directDl(ctx,'🎵 PLAY',ctx.args.join(' '),true); });
cmd({pattern:'video', alias:['mp4','ytv'], desc:'Download YT video direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎬 VIDEO', [`❌ Please send a video name or link - Example: .video Faded`])); await directDl(ctx,'🎬 VIDEO',ctx.args.join(' '),false); });
cmd({pattern:'tiktok', alias:['tt','tiktokdl'], desc:'TikTok direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url||!url.includes('tiktok')) return ctx.reply(box('🎵 TIKTOK', [`❌ Please send a valid TikTok link`])); await directDl(ctx,'🎵 TIKTOK',url,false); });
cmd({pattern:'fb', alias:['facebook'], desc:'FB direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('📘 FB', [`❌ Please send a valid Facebook link`])); await directDl(ctx,'📘 FB',url,false); });
cmd({pattern:'ig', alias:['insta','instagram'], desc:'IG direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('📸 IG', [`❌ Please send a valid Instagram link`])); await directDl(ctx,'📸 IG',url,false); });
cmd({pattern:'x', alias:['twitter'], desc:'X direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🐦 X', [`❌ Please send a valid X link`])); await directDl(ctx,'🐦 X',url,false); });
cmd({pattern:'apk', alias:['app','playstore','apkdl'], desc:'APK direct link', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('📦 APK', [`❌ Please send an app name - Example: .apk WhatsApp`])); await ctx.reply(box('📦 APK', [`📦 APK for "${ctx.args.join(' ')}" - Download here: https://apkpure.com/search?q=${encodeURIComponent(ctx.args.join(' '))}`])); });
cmd({pattern:'spotify', alias:['spot','spdl'], desc:'Spotify direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎧 SPOTIFY', [`❌ Please send a Spotify song name or link`])); await directDl(ctx,'🎧 SPOTIFY',ctx.args.join(' '),true); });
cmd({pattern:'pinterest', alias:['pin','pindl'], desc:'Pinterest direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx)||ctx.args.join(' '); if(!url) return ctx.reply(box('📌 PINTEREST', [`❌ Please send a Pinterest link`])); await directDl(ctx,'📌 PINTEREST',url,false); });
cmd({pattern:'mediafire', alias:['mf','mfdl'], desc:'Mediafire direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('📁 MEDIAFIRE', [`❌ Please send a Mediafire link`])); await directDl(ctx,'📁 MEDIAFIRE',url,false); });
cmd({pattern:'gdrive', alias:['drive','gd'], desc:'GDrive direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('💾 GDRIVE', [`❌ Please send a Google Drive link`])); await directDl(ctx,'💾 GDRIVE',url,false); });
cmd({pattern:'threads', alias:['threadsdl'], desc:'Threads direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🧵 THREADS', [`❌ Please send a Threads link`])); await directDl(ctx,'🧵 THREADS',url,false); });
cmd({pattern:'reddit', alias:['redditdl'], desc:'Reddit direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🟠 REDDIT', [`❌ Please send a Reddit link`])); await directDl(ctx,'🟠 REDDIT',url,false); });
cmd({pattern:'soundcloud', alias:['scdl','sounddl'], desc:'SoundCloud direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎧 SOUNDCLOUD', [`❌ Please send a SoundCloud name or link`])); await directDl(ctx,'🎧 SOUNDCLOUD',ctx.args.join(' '),true); });
cmd({pattern:'ytmp3', alias:['ytmp3dl'], desc:'YT to MP3 direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 YTMP3', [`❌ Please send a YouTube name or link`])); await directDl(ctx,'🎵 YTMP3',ctx.args.join(' '),true); });
cmd({pattern:'ytmp4', alias:['ytmp4dl'], desc:'YT to MP4 direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎬 YTMP4', [`❌ Please send a YouTube name or link`])); await directDl(ctx,'🎬 YTMP4',ctx.args.join(' '),false); });
cmd({pattern:'ytshorts', alias:['shorts'], desc:'YT Shorts direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx)||ctx.args.join(' '); if(!url) return ctx.reply(box('📱 YT SHORTS', [`❌ Please send a YouTube Shorts link`])); await directDl(ctx,'📱 YT SHORTS',url,false); });
cmd({pattern:'lyrics', alias:['lyric'], desc:'Lyrics direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎤 LYRICS', [`❌ Please send a song name - Example: .lyrics Faded`])); try{ const q=ctx.args.join(' '); const {data}=await axios.get(`https://lrclib.net/api/search?track_name=${encodeURIComponent(q)}`,{timeout:15000}); const hit=data&&data[0]; if(!hit||!hit.plainLyrics) throw new Error('No lyrics'); await ctx.reply(box('🎤 LYRICS', [String(hit.plainLyrics).slice(0,3000)])); }catch{ await ctx.reply(box('🎤 LYRICS', [`🎤 Lyrics for "${ctx.args.join(' ')}" - Search here: https://genius.com/search?q=${encodeURIComponent(ctx.args.join(' '))}`])); } });
cmd({pattern:'ytaudio', alias:['yta'], desc:'YT Audio direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 YT AUDIO', [`❌ Please send a YouTube name or link`])); await directDl(ctx,'🎵 YT AUDIO',ctx.args.join(' '),true); });
cmd({pattern:'ytsearch', alias:['yts','ytsrch'], desc:'YT Search direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🔍 YT SEARCH', [`❌ Please send a search name`])); try{ const res=await ytSearch(ctx.args.join(' ')); if(!res.length) throw new Error('No results'); await ctx.reply(box('🔍 YT SEARCH', res.slice(0,5).map((v,i)=>`${i+1}. ${v.title} - ${v.url}`))); }catch(e){ await ctx.reply(box('❌ YT SEARCH FAILED', [`❌ YT search failed: ${e.message}`])); } });
cmd({pattern:'audio', alias:['audiodl'], desc:'Audio direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 AUDIO', [`❌ Please send a song name or link`])); await directDl(ctx,'🎵 AUDIO',ctx.args.join(' '),true); });
cmd({pattern:'twitch', alias:['twitchdl'], desc:'Twitch direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🟣 TWITCH', [`❌ Please send a Twitch link`])); await directDl(ctx,'🟣 TWITCH',url,false); });
cmd({pattern:'vimeo', alias:['vimeodl'], desc:'Vimeo direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎬 VIMEO', [`❌ Please send a Vimeo link`])); await directDl(ctx,'🎬 VIMEO',url,false); });
cmd({pattern:'dailymotion', alias:['dm','dmdll'], desc:'Dailymotion direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎬 DAILYMOTION', [`❌ Please send a Dailymotion link`])); await directDl(ctx,'🎬 DAILYMOTION',url,false); });
cmd({pattern:'mixcloud', alias:['mixdl'], desc:'Mixcloud direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎧 MIXCLOUD', [`❌ Please send a Mixcloud name or link`])); await directDl(ctx,'🎧 MIXCLOUD',ctx.args.join(' '),true); });
cmd({pattern:'audiomack', alias:['amdl'], desc:'Audiomack direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 AUDIOMACK', [`❌ Please send an Audiomack name or link`])); await directDl(ctx,'🎵 AUDIOMACK',ctx.args.join(' '),true); });
cmd({pattern:'boomplay', alias:['bpdl'], desc:'Boomplay direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 BOOMPLAY', [`❌ Please send a Boomplay name or link`])); await directDl(ctx,'🎵 BOOMPLAY',ctx.args.join(' '),true); });
cmd({pattern:'deezer', alias:['dzdl'], desc:'Deezer direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 DEEZER', [`❌ Please send a Deezer name or link`])); await directDl(ctx,'🎵 DEEZER',ctx.args.join(' '),true); });
cmd({pattern:'applemusic', alias:['amusic','appledl'], desc:'Apple Music direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🍎 APPLE MUSIC', [`❌ Please send an Apple Music name or link`])); await directDl(ctx,'🍎 APPLE MUSIC',ctx.args.join(' '),true); });
cmd({pattern:'jiosaavn', alias:['saavn'], desc:'JioSaavn direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎵 JIOSAAVN', [`❌ Please send a JioSaavn name or link`])); await directDl(ctx,'🎵 JIOSAAVN',ctx.args.join(' '),true); });
cmd({pattern:'ringtone', alias:['tone'], desc:'Ringtone direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🔔 RINGTONE', [`❌ Please send a ringtone name`])); await directDl(ctx,'🔔 RINGTONE',ctx.args.join(' '),true); });
cmd({pattern:'memeaudio', alias:['memesound'], desc:'Meme sound direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('😂 MEME SOUND', [`❌ Please send a meme sound name`])); await directDl(ctx,'😂 MEME SOUND',ctx.args.join(' '),true); });
cmd({pattern:'tiktokmp3', alias:['ttmp3','ttaudio'], desc:'TikTok MP3 direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎵 TIKTOK MP3', [`❌ Please send a TikTok link`])); await directDl(ctx,'🎵 TIKTOK MP3',url,true); });
cmd({pattern:'tiktokmp4', alias:['ttmp4','ttvideo'], desc:'TikTok MP4 direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎬 TIKTOK MP4', [`❌ Please send a TikTok link`])); await directDl(ctx,'🎬 TIKTOK MP4',url,false); });
cmd({pattern:'igreel', alias:['reel','reels'], desc:'IG Reel direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎬 IG REEL', [`❌ Please send an Instagram Reel link`])); await directDl(ctx,'🎬 IG REEL',url,false); });
cmd({pattern:'fbmp3', alias:['fbaudio'], desc:'FB MP3 direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); if(!url) return ctx.reply(box('🎵 FB MP3', [`❌ Please send a Facebook link`])); await directDl(ctx,'🎵 FB MP3',url,true); });
cmd({pattern:'ytdl', alias:['ytdownload'], desc:'YT Downloader direct', category:'download'}, async(ctx)=>{ if(!ctx.args.length) return ctx.reply(box('🎬 YTDL', [`❌ Please send a YouTube name or link`])); await directDl(ctx,'🎬 YTDL',ctx.args.join(' '),false); });
cmd({pattern:'sunoai', alias:['suno','sunodl'], desc:'Suno AI song download direct', category:'download'}, async(ctx)=>{ const url=getUrlFromCtx(ctx); const q=ctx.args.join(' '); if(!url && !q) return ctx.reply(box('🎵 SUNOAI', [`❌ Please send a Suno song link or song name - Example: .sunoai <link>`])); if(url){ await directDl(ctx,'🎵 SUNOAI',url,true); return; } await ctx.reply(box('🎵 SUNOAI', [`🎵 Suno search for "${q}" - Open: https://suno.com/search/${encodeURIComponent(q)} - Copy link and send .sunoai <link>`])); });

console.log('✅ download.js loaded - 38 commands');
