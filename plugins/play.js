const axios = require('axios');
const { cmd } = require('../lib/registry');
async function buf(u){ try{ const {data}=await axios.get(u,{responseType:'arraybuffer',timeout:120000}); return Buffer.from(data); }catch{ return null; } }
cmd({pattern:'play',alias:['song'],desc:'Play audio doc',category:'download'},async({conn,mek,text,reply})=>{
  if(!text || !text.trim()) return reply('Usage: .play Faded');
  try{
    await reply('🎵 Downloading...');
    let v=null, title=text;
    try{ const s=await axios.get(`https://api.vreden.my.id/api/ytsearch?query=${encodeURIComponent(text)}`,{timeout:20000}); v=s?.data?.result?.[0]||null; if(v?.title) title=v.title; }catch{}
    if(!v?.url) return reply('❌ Song not found. Try another name.');
    const clean=String(title).replace(/[\\/:*?"<>|]/g,'').slice(0,60)||'song';
    let dl=null;
    try{ const a=await axios.get(`https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(v.url)}`,{timeout:40000}); dl=a?.data?.result?.download?.url||a?.data?.result?.url||null; }catch{}
    if(!dl){ try{ const b=await axios.get(`https://apis.davidcyriltech.my.id/download/ytmp3?url=${encodeURIComponent(v.url)}`,{timeout:40000}); dl=b?.data?.result?.download_url||b?.data?.result?.url||null; }catch{} }
    if(!dl) return reply('❌ Download link failed. Try again in 30s.');
    const file=await buf(dl); if(!file || file.length<1000) return reply('❌ File empty. Try again.');
    await conn.sendMessage(mek.key.remoteJid,{document:file,mimetype:'audio/mpeg',fileName:`${clean}.mp3`,caption:`*🦋POUNDZ-MD*\n🎵 ${clean}`},{quoted:mek});
  }catch(e){ console.log('play error',e.message); reply('❌ Failed. Try .play '+text); }
});
