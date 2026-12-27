// lib/direct.js - NO API ENGINE
const { exec }=require('child_process');
const axios=require('axios'); const cheerio=require('cheerio');
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36';
const HEADERS={ 'User-Agent':UA, 'Accept':'text/html,application/xhtml+xml', 'Accept-Language':'en-US,en;q=0.9' };
async function ytSearch(q){
  const {data}=await axios.get(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,{headers:HEADERS,timeout:20000});
  const m=[...data.matchAll(/"videoId":"([^"]+)".*?"title":\{"runs":\[\{"text":"([^"]+)"/g)];
  return m.slice(0,5).map(x=>({title:x[2],url:`https://youtu.be/${x[1]}`}));
}
function ytdlp(url,audioOnly=true){
  return new Promise((res,rej)=>{
    const args=audioOnly?`-x --audio-format mp3 -o -`:`-f "mp4[height<=720]" -o -`;
    exec(`yt-dlp ${args} "${url}"`,{maxBuffer:100*1024*1024,timeout:120000},(e,stdout)=>{
      if(e) return rej(new Error('yt-dlp failed'));
      res(Buffer.from(stdout,'binary'));
    });
  });
}
async function lyricsDl(song){
  const {data}=await axios.get(`https://genius.com/search?q=${encodeURIComponent(song)}`,{headers:HEADERS});
  const $=cheerio.load(data); const link=$('.mini_card').first().attr('href'); if(!link) return null;
  const p=await axios.get(link,{headers:HEADERS}); const $$=cheerio.load(p.data);
  return $$('[data-lyrics-container="true"]').text().trim();
}
async function sunoDl(url){
  const {data}=await axios.get(url,{headers:HEADERS});
  const m=data.match(/(https:\/\/[^"'\s]+\.mp3[^"'\s]*)/)||data.match(/audio_url":"([^"]+)"/);
  return m?m[1]:null;
}
async function eplTable(){
  const {data}=await axios.get('https://www.bbc.com/sport/football/premier-league/table',{headers:HEADERS});
  const $=cheerio.load(data); const out=[];
  $('tbody tr').slice(0,10).each((i,el)=>{ const team=$(el).find('td').eq(1).text().trim(); const pts=$(el).find('td').eq(9).text().trim(); if(team) out.push(`${i+1}. ${team} - ${pts}pts`); });
  return out.join('\n')||'No table found';
}
module.exports={ ytSearch, ytdlp, lyricsDl, sunoDl, eplTable, HEADERS };
