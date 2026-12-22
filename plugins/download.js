const axios = require('axios');
const { cmd } = require('../lib/registry');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
async function buf(u){ try{ const {data}=await axios.get(u,{responseType:'arraybuffer',timeout:120000}); return Buffer.from(data); }catch{ return null; } }
async function getYt(q){ try{ const s=await axios.get(`https://api.vreden.my.id/api/ytsearch?query=${encodeURIComponent(q)}`,{timeout:20000}); return s?.data?.result?.[0]||null; }catch{ return null; } }

// 1 PLAY
cmd({pattern:'play',desc:'Play audio doc',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .play Faded');
  try{ await reply('🎵 Downloading...');
    const v=await getYt(text); if(!v?.url) return reply('❌ Not found');
    const clean=String(v.title||text).replace(/[\\/:*?"<>|]/g,'').slice(0,60)||'song';
    let dl=null;
    try{ const a=await axios.get(`https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(v.url)}`,{timeout:40000}); dl=a?.data?.result?.download?.url||a?.data?.result?.url||null; }catch{}
    if(!dl){ try{ const b=await axios.get(`https://apis.davidcyriltech.my.id/download/ytmp3?url=${encodeURIComponent(v.url)}`,{timeout:40000}); dl=b?.data?.result?.download_url||b?.data?.result?.url||null; }catch{} }
    if(!dl) return reply('❌ Link failed');
    const f=await buf(dl); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{document:f,mimetype:'audio/mpeg',fileName:`${clean}.mp3`,caption:`*🦋POUNDZ-MD*\n🎵 ${clean}`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 2 VIDEO
cmd({pattern:'video',desc:'Video doc',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .video Faded');
  try{ await reply('🎬 Downloading...');
    const v=await getYt(text); if(!v?.url) return reply('❌ Not found');
    const clean=String(v.title||text).replace(/[\\/:*?"<>|]/g,'').slice(0,60)||'video';
    let dl=null;
    try{ const a=await axios.get(`https://api.vreden.my.id/api/ytmp4?url=${encodeURIComponent(v.url)}`,{timeout:40000}); dl=a?.data?.result?.download?.url||a?.data?.result?.url||null; }catch{}
    if(!dl){ try{ const b=await axios.get(`https://apis.davidcyriltech.my.id/download/ytmp4?url=${encodeURIComponent(v.url)}`,{timeout:40000}); dl=b?.data?.result?.download_url||b?.data?.result?.url||null; }catch{} }
    if(!dl) return reply('❌ Link failed');
    const f=await buf(dl); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{document:f,mimetype:'video/mp4',fileName:`${clean}.mp4`,caption:`*🦋POUNDZ-MD*\n🎬 ${clean}`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 3 FACEBOOK audio
cmd({pattern:'facebook',desc:'FB audio doc',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .facebook <link>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/fbdownload?url=${encodeURIComponent(text)}`,{timeout:25000});
    const url=data?.result?.[0]?.url||data?.result?.url||null; if(!url) return reply('❌ Failed');
    const f=await buf(url); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{document:f,mimetype:'audio/mpeg',fileName:`FB-Audio.mp3`,caption:`*🦋POUNDZ-MD* 📘 FB Audio`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 4 FB video
cmd({pattern:'fb',desc:'FB video',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .fb <link>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/fbdownload?url=${encodeURIComponent(text)}`,{timeout:25000});
    const url=data?.result?.[0]?.url||data?.result?.url||null; if(!url) return reply('❌ Failed');
    const f=await buf(url); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{video:f,caption:`*🦋POUNDZ-MD* 📘 FB Video`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 5 TIKTOK audio
cmd({pattern:'tiktok',desc:'TikTok audio doc',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .tiktok <link>');
  try{ let dl=null;
    try{ const a=await axios.get(`https://tikwm.com/api/?url=${encodeURIComponent(text)}`,{timeout:25000}); dl=a?.data?.data?.music||a?.data?.data?.play||null; }catch{}
    if(!dl) return reply('❌ Failed');
    const f=await buf(dl); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{document:f,mimetype:'audio/mpeg',fileName:`TikTok-Audio.mp3`,caption:`*🦋POUNDZ-MD* 🎵 TikTok Audio`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 6 TT video
cmd({pattern:'tt',desc:'TikTok video',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .tt <link>');
  try{ const a=await axios.get(`https://tikwm.com/api/?url=${encodeURIComponent(text)}`,{timeout:25000});
    const dl=a?.data?.data?.play||null; if(!dl) return reply('❌ Failed');
    const f=await buf(dl); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{video:f,caption:`*🦋POUNDZ-MD* 🎵 TikTok`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 7 IG audio
cmd({pattern:'ig',desc:'IG audio doc',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .ig <link>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(text)}`,{timeout:25000});
    const url=data?.result?.[0]?.url||data?.result?.url||null; if(!url) return reply('❌ Failed');
    const f=await buf(url); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{document:f,mimetype:'audio/mpeg',fileName:`IG-Audio.mp3`,caption:`*🦋POUNDZ-MD* 📸 IG Audio`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 8 INSTA video
cmd({pattern:'insta',desc:'IG video',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .insta <link>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(text)}`,{timeout:25000});
    const url=data?.result?.[0]?.url||data?.result?.url||null; if(!url) return reply('❌ Failed');
    const f=await buf(url); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{video:f,caption:`*🦋POUNDZ-MD* 📸 IG`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 9 APK link
cmd({pattern:'apk',desc:'APK link',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .apk whatsapp');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/apk?query=${encodeURIComponent(text)}`,{timeout:20000});
    const r=data?.result||null; if(!r) return reply('❌ Not found');
    reply(`📱 *${r.name||text}*\nVersion: ${r.version||'N/A'}\nSize: ${r.size||'N/A'}\n🔗 ${r.download||r.url||''}`);
  }catch{ reply('❌ Failed'); }
});
// 10 APKDL file
cmd({pattern:'apkdl',desc:'APK file',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .apkdl whatsapp');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/apk?query=${encodeURIComponent(text)}`,{timeout:20000});
    const r=data?.result||null; const dl=r?.download||r?.url||null; if(!dl) return reply('❌ No file. Use .apk '+text);
    const f=await buf(dl); if(!f) return reply('❌ Empty. Use .apk '+text);
    await conn.sendMessage(mek.key.remoteJid,{document:f,mimetype:'application/vnd.android.package-archive',fileName:`${r.name||text}.apk`,caption:`*🦋POUNDZ-MD* 📱 ${r.name||text}`},{quoted:mek});
  }catch{ reply('❌ Too big. Use .apk '+text); }
});
// 11 MOVIE
cmd({pattern:'movie',desc:'Movie search',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .movie Avengers');
  try{ const {data}=await axios.get(`https://yts.mx/api/v2/list_movies.json?query_term=${encodeURIComponent(text)}&limit=1`,{timeout:15000});
    const m=data?.data?.movies?.[0]; if(!m) return reply('❌ Not found');
    reply(`🎬 *${m.title} (${m.year})*\n⭐ ${m.rating}\n${(m.summary||'').slice(0,400)}\n🔗 https://yts.mx/movies/${m.slug}`);
  }catch{ reply('❌ Failed'); }
});
// 12 YTS
cmd({pattern:'yts',desc:'YTS list',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .yts Avengers');
  try{ const {data}=await axios.get(`https://yts.mx/api/v2/list_movies.json?query_term=${encodeURIComponent(text)}&limit=3`,{timeout:15000});
    const ms=data?.data?.movies||[]; if(!ms.length) return reply('❌ Not found');
    reply(ms.map(m=>`🎬 ${m.title} (${m.year}) ⭐${m.rating}\nhttps://yts.mx/movies/${m.slug}`).join('\n\n'));
  }catch{ reply('❌ Failed'); }
});
// 13 PINDL
cmd({pattern:'pindl',desc:'Pinterest',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .pindl <link>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/pinterest?url=${encodeURIComponent(text)}`,{timeout:20000});
    const url=data?.result?.url||null; if(!url) return reply('❌ Failed');
    const f=await buf(url); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{image:f,caption:`*🦋POUNDZ-MD* 📌`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 14 SURAH
cmd({pattern:'surah',desc:'Quran',category:'download'},async({text,reply})=>{
  const n=text||'1';
  try{ const {data}=await axios.get(`https://api.alquran.cloud/v1/surah/${n}`,{timeout:15000});
    const s=data?.data; if(!s) return reply('❌ Use .surah 1-114');
    reply(`🕌 *${s.englishName} (${s.name})*\n${s.englishNameTranslation}\nAyahs: ${s.numberOfAyahs}`);
  }catch{ reply('❌ Use .surah 1-114'); }
});
// 15 TTS
cmd({pattern:'tts',desc:'TTS',category:'download'},async({conn,mek,args,reply})=>{
  const lang=args[0]||'en'; const q=args.slice(1).join(' ');
  if(!q) return reply('Usage: .tts en Hello');
  try{ const url=`https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(q)}&tl=${lang}&client=tw-ob`;
    const f=await buf(url); if(!f) return reply('❌ Failed');
    await conn.sendMessage(mek.key.remoteJid,{audio:f,mimetype:'audio/mp4'},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 16 GITCLONE
cmd({pattern:'gitclone',desc:'Github zip',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .gitclone https://github.com/user/repo');
  const c=text.replace(/\/$/,'').replace('.git','');
  reply(`📦 *Git Clone*\nZIP: ${c}/archive/refs/heads/main.zip`);
});
// 17 DL
cmd({pattern:'dl',desc:'Universal',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .dl <link>');
  if(text.includes('tiktok')) return reply('Use .tiktok '+text);
  if(text.includes('instagram')) return reply('Use .ig '+text);
  if(text.includes('facebook')) return reply('Use .facebook '+text);
  if(text.includes('youtube')) return reply('Use .play '+text);
  reply('❌ Use TikTok / IG / FB / YT link');
});
// 18 SPOTIFY
cmd({pattern:'spotify',desc:'Spotify info',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .spotify <link or name>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/spotify?url=${encodeURIComponent(text)}`,{timeout:20000});
    const r=data?.result||null; if(r?.title) return reply(`🎵 *${r.title}*\nArtist: ${r.artist||''}\n🔗 ${r.url||text}`);
    reply(`🎵 Spotify: ${text}\nhttps://open.spotify.com/search/${encodeURIComponent(text)}`);
  }catch{ reply('❌ Failed'); }
});
// 19 SOUNDCLOUD
cmd({pattern:'soundcloud',desc:'SoundCloud',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .soundcloud <link>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/soundcloud?url=${encodeURIComponent(text)}`,{timeout:20000});
    const url=data?.result?.url||null; if(!url) return reply('❌ Failed');
    const f=await buf(url); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{document:f,mimetype:'audio/mpeg',fileName:`SoundCloud.mp3`,caption:`*🦋POUNDZ-MD* 🎵`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 20 TWITTER / X
cmd({pattern:'twitter',desc:'Twitter video',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .twitter <link>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/twitter?url=${encodeURIComponent(text)}`,{timeout:20000});
    const url=data?.result?.url||data?.result?.[0]?.url||null; if(!url) return reply('❌ Failed');
    const f=await buf(url); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{video:f,caption:`*🦋POUNDZ-MD* 𝕏 Twitter`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 21 THREADS
cmd({pattern:'threads',desc:'Threads video',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .threads <link>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/threads?url=${encodeURIComponent(text)}`,{timeout:20000});
    const url=data?.result?.url||null; if(!url) return reply('❌ Failed. Try .ig '+text);
    const f=await buf(url); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{video:f,caption:`*🦋POUNDZ-MD* Threads`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 22 MEDIAFIRE
cmd({pattern:'mediafire',desc:'MediaFire link',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .mediafire <link>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/mediafire?url=${encodeURIComponent(text)}`,{timeout:20000});
    const r=data?.result||null; if(!r) return reply('❌ Failed');
    reply(`📁 *${r.filename||'File'}*\nSize: ${r.size||'N/A'}\n🔗 ${r.url||r.download||text}`);
  }catch{ reply('❌ Failed'); }
});
// 23 GDRIVE
cmd({pattern:'gdrive',desc:'Google Drive',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .gdrive <link>');
  const id=(text.match(/[-\w]{25,}/)||[])[0];
  if(!id) return reply('❌ Bad Drive link');
  reply(`📁 *Google Drive*\nDirect: https://drive.google.com/uc?export=download&id=${id}\nOpen in browser.`);
});
// 24 TERABOX
cmd({pattern:'terabox',desc:'Terabox',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .terabox <link>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/terabox?url=${encodeURIComponent(text)}`,{timeout:20000});
    const r=data?.result||null; if(!r) return reply('❌ Failed');
    reply(`📦 *Terabox*\n${r.filename||''}\n🔗 ${r.url||r.download||text}`);
  }catch{ reply('❌ Failed'); }
});
// 25 CAPCUT
cmd({pattern:'capcut',desc:'CapCut template',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .capcut <link>');
  try{ const {data}=await axios.get(`https://api.vreden.my.id/api/capcut?url=${encodeURIComponent(text)}`,{timeout:20000});
    const r=data?.result||null; if(!r) return reply('❌ Failed');
    reply(`✂️ *CapCut*\n${r.title||''}\n🔗 ${r.url||text}`);
  }catch{ reply('❌ Failed'); }
});
// 26 SAVE
cmd({pattern:'save',desc:'Save quoted media',category:'download'},async({conn,mek,quoted,reply})=>{
  try{ const q=quoted?.message||mek.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if(!q) return reply('Reply to image/video/audio with .save');
    const type=Object.keys(q)[0];
    const stream=await downloadContentFromMessage(q[type],type.replace('Message',''));
    let b=Buffer.alloc(0); for await(const c of stream) b=Buffer.concat([b,c]);
    if(type.includes('image')) await conn.sendMessage(mek.key.remoteJid,{image:b,caption:'*🦋POUNDZ-MD* Saved'},{quoted:mek});
    else if(type.includes('video')) await conn.sendMessage(mek.key.remoteJid,{video:b,caption:'*🦋POUNDZ-MD* Saved'},{quoted:mek});
    else if(type.includes('audio')) await conn.sendMessage(mek.key.remoteJid,{audio:b,mimetype:'audio/mp4'},{quoted:mek});
    else await conn.sendMessage(mek.key.remoteJid,{document:b,mimetype:'application/octet-stream',fileName:'saved'},{quoted:mek});
  }catch{ reply('❌ Save failed'); }
});
// 27 TSTICKER
cmd({pattern:'tsticker',desc:'Text sticker',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .tsticker Hello');
  try{ const url=`https://api.vreden.my.id/api/ttp?text=${encodeURIComponent(text)}`;
    const f=await buf(url); if(!f) return reply('❌ Failed');
    await conn.sendMessage(mek.key.remoteJid,{sticker:f},{quoted:mek}); }catch{ reply('❌ Failed'); }
});
// 28 DLNPM
cmd({pattern:'dlnpm',desc:'NPM package',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .dlnpm axios');
  try{ const {data}=await axios.get(`https://registry.npmjs.org/${encodeURIComponent(text)}/latest`,{timeout:15000});
    reply(`📦 *${data.name}* v${data.version}\n${data.description||''}\n🔗 ${data.dist.tarball}`); }catch{ reply('❌ Not found'); }
});
// 29 MEGADL
cmd({pattern:'megadl',desc:'Mega info',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .megadl <mega link>');
  reply(`☁️ *MEGA*\nLink: ${text}\nOpen in browser. Mega needs key.`);
});
// 30 TIKTOKSEARCH
cmd({pattern:'tiktoksearch',desc:'Search TikTok',category:'download'},async({conn,mek,text,reply})=>{
  if(!text) return reply('Usage: .tiktoksearch cat');
  try{ const {data}=await axios.get(`https://tikwm.com/api/feed/search?keywords=${encodeURIComponent(text)}`,{timeout:20000});
    const v=data?.data?.videos?.[0]; if(!v) return reply('❌ Not found');
    const f=await buf(v.play); if(!f) return reply('❌ Empty');
    await conn.sendMessage(mek.key.remoteJid,{video:f,caption:`*🦋POUNDZ-MD*\n${v.title||''}`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
// 31 YTSEARCH
cmd({pattern:'ytsearch',desc:'YT search',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .ytsearch Faded');
  const v=await getYt(text); if(!v) return reply('❌ Not found');
  reply(`🎬 *${v.title}*\n🔗 ${v.url}\nUse .play ${text}`);
});
// 32 LYRICS
cmd({pattern:'lyrics',desc:'Lyrics',category:'download'},async({text,reply})=>{
  if(!text) return reply('Usage: .lyrics Alan Walker - Faded');
  try{ const [a,t]=text.split('-').map(s=>s.trim());
    const {data}=await axios.get(`https://api.lyrics.ovh/v1/${encodeURIComponent(a)}/${encodeURIComponent(t||'Faded')}`,{timeout:15000});
    if(!data?.lyrics) return reply('❌ Lyrics not found');
    reply(data.lyrics.slice(0,3000)); }catch{ reply('❌ Not found'); }
});

console.log('[POUNDZ] download.js loaded - 32 COMMANDS');
