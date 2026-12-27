// lib/api.js - POUNDZ-MD - FIXED - AI + IMAGE FIX
const axios = require('axios');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
async function getJSON(url, timeout = 30000) {
  const r = await axios.get(url, { timeout, headers: { 'User-Agent': UA }, maxRedirects: 5 });
  return r.data;
}
function asUrl(v) {
  if (!v) return null;
  if (typeof v === 'string') return v.startsWith('http') ? v : null;
  if (Array.isArray(v)) { for (const x of v) { const u = asUrl(x); if (u) return u; } return null; }
  if (typeof v === 'object') { for (const k of ['url','link','download','src','href','play','video']) { const u = asUrl(v[k]); if (u) return u; } }
  return null;
}
function findMedia(obj, keys, wantMp4) {
  if (!obj || typeof obj !== 'object') return null;
  for (const k of keys) {
    const u = asUrl(obj[k]);
    if (u) { if (!wantMp4) return u; if (u.includes('.mp4') || u.includes('video') || u.includes('cdn') || u.includes('tiktok')) return u; }
  }
  for (const nest of ['result','data','download','downloads']) {
    if (obj[nest] && typeof obj[nest] === 'object') { const u = findMedia(obj[nest], keys, wantMp4); if (u) return u; }
  }
  return null;
}
function pick(obj, keys) { return findMedia(obj, keys, false); }
function pickText(d) {
  if (!d) return null; if (typeof d === 'string') return d;
  const c = d.result || d.data || d;
  if (typeof c === 'string') return c;
  if (typeof c === 'object') return c.result || c.response || c.answer || c.text || c.reply || c.message || null;
  return null;
}
function norm(d, apiName) {
  if (!d) return null;
  if (typeof d === 'string') return { url: d, _api: apiName };
  const flat = d.result || d.data || {};
  const merged = { ...flat, ...d };
  const out = { ...d };
  out.title = merged.title || merged.desc || merged.caption || merged.name || '';
  out.duration = merged.duration || merged.dur || '';
  out.author = merged.author?.nickname || merged.author?.name || merged.author || merged.nickname || merged.creator || '';
  out.thumbnail = asUrl(merged.thumbnail || merged.thumb || merged.cover || merged.image || merged.poster) || '';
  out.video = findMedia(merged, ['video','nowm','no_watermark','play','wmplay','hd','sd'], true) || findMedia(merged, ['video','nowm','play'], false);
  out.audio = asUrl(merged.audio || merged.mp3) || '';
  out.image = asUrl(merged.image || merged.photo || merged.thumbnail || merged.cover) || '';
  const dl = asUrl(merged.download || merged.dl || merged.link || merged.apk);
  out.download = out.video || out.audio || (dl && !dl.includes('.jpg') && !dl.includes('.png') && !dl.includes('.webp') ? dl : '') || '';
  out.url = out.video || out.audio || out.download || out.image || '';
  out._api = apiName;
  out.name = merged.name || merged.app || '';
  out.version = merged.version || merged.ver || '';
  out.apk = asUrl(merged.apk || merged.download || merged.url) || '';
  if (Array.isArray(d.result)) out.list = d.result;
  if (Array.isArray(d.results)) out.list = d.results;
  return out;
}
async function tryAll(label, tries, allowImage = false) {
  for (const t of tries) {
    try {
      const d = await t.fn();
      const hasMedia = d && (d.video || d.audio || d.download);
      const isImageOnly = d && !d.video && !d.audio && d.image;
      if (hasMedia && !isImageOnly) return d;
      if (allowImage && isImageOnly) return d;
      if (allowImage && d && d.image) return d;
      console.log(`[API] ${label} ${t.name} FAILED - No real media URL`);
    } catch (e) { console.log(`[API] ${label} ${t.name} ERROR:`, e.message); }
  }
  throw new Error(`All ${label} APIs failed`);
}
async function tiktok(url) {
  return tryAll('TikTok', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/tiktok?url=${encodeURIComponent(url)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/tiktok?url=${encodeURIComponent(url)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/tiktok?url=${encodeURIComponent(url)}`), 'Delirius') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/tiktok?url=${encodeURIComponent(url)}`), 'David') },
  ]);
}
async function play(q) {
  return tryAll('Play', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/ytmp3?url=${encodeURIComponent(q)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/ytmp3?q=${encodeURIComponent(q)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/ytmp3?q=${encodeURIComponent(q)}`), 'Delirius') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/ytmp3?q=${encodeURIComponent(q)}`), 'David') },
  ]);
}
async function video(q) {
  return tryAll('Video', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/ytmp4?url=${encodeURIComponent(q)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/ytmp4?q=${encodeURIComponent(q)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/ytmp4?q=${encodeURIComponent(q)}`), 'Delirius') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/ytmp4?q=${encodeURIComponent(q)}`), 'David') },
  ]);
}
async function fb(url) {
  return tryAll('FB', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/facebook?url=${encodeURIComponent(url)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/fb?url=${encodeURIComponent(url)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/facebook?url=${encodeURIComponent(url)}`), 'Delirius') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/facebook?url=${encodeURIComponent(url)}`), 'David') },
  ]);
}
async function ig(url) {
  return tryAll('IG', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/instagram?url=${encodeURIComponent(url)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/ig?url=${encodeURIComponent(url)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/instagram?url=${encodeURIComponent(url)}`), 'Delirius') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/instagram?url=${encodeURIComponent(url)}`), 'David') },
  ], true);
}
async function x(url) {
  return tryAll('X', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/twitter?url=${encodeURIComponent(url)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/twitter?url=${encodeURIComponent(url)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/twitter?url=${encodeURIComponent(url)}`), 'Delirius') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/twitter?url=${encodeURIComponent(url)}`), 'David') },
  ], true);
}
async function apk(q) {
  return tryAll('APK', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/apk?query=${encodeURIComponent(q)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/apk?q=${encodeURIComponent(q)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/apk?q=${encodeURIComponent(q)}`), 'Delirius') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/apk?q=${encodeURIComponent(q)}`), 'David') },
  ], true);
}
async function scrapeAdult(url, site) {
  const html = (await axios.get(url, { timeout: 30000, headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Cookie': 'age_verified=1', 'Referer': 'https://www.google.com/' }, maxRedirects: 5 })).data;
  const s = String(html);
  const title = (s.match(/<title>([^<]+)<\/title>/i)?.[1] || site).replace(' - XVIDEOS.COM', '').replace(' - XNXX.COM', '').trim();
  const thumb = s.match(/property="og:image" content="([^"]+)"/i)?.[1] || '';
  let video = s.match(/setVideoUrlHigh\(['"]([^'"]+)['"]\)/i)?.[1] || s.match(/setVideoUrlLow\(['"]([^'"]+)['"]\)/i)?.[1] || s.match(/setVideoUrl\(['"]([^'"]+)['"]\)/i)?.[1] || s.match(/"videoUrl"\s*:\s*"([^"]+)"/i)?.[1] || s.match(/property="og:video" content="([^"]+)"/i)?.[1] || '';
  video = video.replace(/\\\//g, '/');
  if (!video) throw new Error('No video URL in page');
  return { video, download: video, url: video, title, thumbnail: thumb, _api: 'Scrape' };
}
async function xvideo(url) {
  try { return await scrapeAdult(url, 'XVIDEO'); } catch (e) { console.log('[API] XVideo Scrape failed:', e.message); }
  return tryAll('XVideo', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/xvideo?url=${encodeURIComponent(url)}`), 'Keith') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/xvideo?url=${encodeURIComponent(url)}`), 'David') },
  ]);
}
async function xnxx(url) {
  try { return await scrapeAdult(url, 'XNXX'); } catch (e) { console.log('[API] Xnxx Scrape failed:', e.message); }
  return tryAll('XNXX', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/xnxx?url=${encodeURIComponent(url)}`), 'Keith') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/xnxx?url=${encodeURIComponent(url)}`), 'David') },
  ]);
}
async function adultSearch(type, q) {
  try {
    const base = type === 'xnxx' ? 'https://www.xnxx.com' : 'https://www.xvideos.com';
    const searchUrl = type === 'xnxx' ? `${base}/search/${encodeURIComponent(q.replace(/\s+/g, '+'))}` : `${base}/?k=${encodeURIComponent(q.replace(/\s+/g, '+'))}`;
    const html = (await axios.get(searchUrl, { timeout: 30000, headers: { 'User-Agent': UA, 'Cookie': 'age_verified=1' } })).data;
    const s = String(html);
    const list = []; const seen = new Set();
    const re = type === 'xnxx' ? /href="(\/video-[a-z0-9]+\/[^"]+)"/gi : /href="(\/video\d+\/[^"]+)"/gi;
    let m; while ((m = re.exec(s)) && list.length < 10) { const p = m[1]; if (seen.has(p)) continue; seen.add(p); list.push({ url: base + p, link: base + p, title: p.split('/').pop().replace(/-/g, ' ').slice(0, 80) || q }); }
    if (list.length) return { list, _api: 'Scrape', title: list[0].title };
  } catch (e) { console.log(`[API] ${type} Search Scrape failed:`, e.message); }
  const urls = [`https://apis-keith.vercel.app/search/${type}?query=${encodeURIComponent(q)}`, `https://apis.davidcyril.name.ng/search/${type}?query=${encodeURIComponent(q)}`];
  for (const u of urls) { try { const d = await getJSON(u); const list = d?.result || d?.data || d?.results || []; if (Array.isArray(list) && list.length) return { list, _api: 'Search', title: list[0]?.title || q }; } catch {} }
  throw new Error('Search failed');
}
async function ai(prompt) {
  const urls = [
    `https://apis-keith.vercel.app/ai/gpt?q=${encodeURIComponent(prompt)}`,
    `https://apis-keith.vercel.app/ai/gpt?prompt=${encodeURIComponent(prompt)}`,
    `https://delirius-apiofc.vercel.app/ai/gpt?prompt=${encodeURIComponent(prompt)}`,
    `https://apis.davidcyril.name.ng/ai/gpt?prompt=${encodeURIComponent(prompt)}`,
    `https://apis.davidcyril.tech/ai/chatbot?query=${encodeURIComponent(prompt)}`,
  ];
  for (const u of urls) {
    try { const d = await getJSON(u, 15000); const r = pickText(d); if (r && typeof r === 'string' && r.length > 2) return r; if (r && typeof r === 'object' && r.answer) return r.answer; } catch {}
  }
  throw new Error('AI failed');
}
async function api(type, opts = {}) {
  const t = String(type).toLowerCase();
  if (t === 'tiktok') return tiktok(opts.url);
  if (t === 'play' || t === 'ytmp3' || t === 'song') return play(opts.q || opts.url || opts.query);
  if (t === 'video' || t === 'ytmp4' || t === 'ytv') return video(opts.q || opts.url || opts.query);
  if (t === 'fb' || t === 'facebook') return fb(opts.url);
  if (t === 'ig' || t === 'insta' || t === 'instagram') return ig(opts.url);
  if (t === 'x' || t === 'twitter') return x(opts.url);
  if (t === 'apk' || t === 'app') return apk(opts.q || opts.query);
  if (t === 'xvideo' || t === 'xv') return xvideo(opts.url);
  if (t === 'xnxx' || t === 'xn') return xnxx(opts.url);
  if (t === 'xvideo-search' || t === 'xv-search') return adultSearch('xvideo', opts.q || opts.query);
  if (t === 'xnxx-search' || t === 'xn-search') return adultSearch('xnxx', opts.q || opts.query);
  if (t === 'ai' || t === 'gpt') return ai(opts.prompt || opts.q || opts.text);
  throw new Error(`Unknown API type: ${type}`);
}
module.exports = { api, tiktok, play, video, fb, ig, x, apk, ai, xvideo, xnxx, adultSearch, getJSON, norm };
