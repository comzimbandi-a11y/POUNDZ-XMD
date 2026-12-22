const axios = require('axios');
const { cmd } = require('../lib/registry');
cmd({pattern:'movie',alias:['drama','cartoon'],desc:'Movie search',category:'download'},async({text,reply})=>{
  if(!text || !text.trim()) return reply('Usage: .movie Avengers');
  try{
    try{
      const {data}=await axios.get(`https://yts.mx/api/v2/list_movies.json?query_term=${encodeURIComponent(text)}&limit=1`,{timeout:15000});
      const m=data?.data?.movies?.[0];
      if(m) return reply(`🎬 *${m.title||text} (${m.year||''})*\n⭐ ${m.rating||'N/A'} | ${(m.genres||[]).join(', ')}\n${(m.summary||'No summary').slice(0,400)}\n🔗 https://yts.mx/movies/${m.slug||''}`);
    }catch{}
    try{
      const t=await axios.get(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(text)}`,{timeout:15000});
      const sh=t?.data?.[0]?.show;
      if(sh) return reply(`🎬 *${sh.name||text}*\n⭐ ${sh.rating?.average||'N/A'} | ${(sh.genres||[]).join(', ')}\n${(sh.summary||'').replace(/<[^>]*>/g,'').slice(0,400)}\n🔗 ${sh.url||''}`);
    }catch{}
    reply('❌ Movie not found. Try full name.');
  }catch{ reply('❌ Failed. Try again'); }
});
