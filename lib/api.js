// lib/api.js - POUNDZ-MD - KHAN FIRST - WITH CONSOLE LOGS
const axios = require('axios');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
async function getJSON(url, timeout = 30000) {
  console.log(`[API] GET ${url.slice(0, 110)}...`);
  const r = await axios.get(url, { timeout, headers: { 'User-Agent': UA }, maxRedirects: 5 });
  console.log(`[API] Status ${r.status} - Got ${JSON.stringify(r.data).slice(0, 200)}...`);
  return r.data;
}
function pick(obj, keys) {
  if (!obj || typeof obj !== 'object') return null;
  for (const k of keys) { if (obj[k]) return obj[k]; }
  for (const nest of ['result', 'data', 'download', 'downloads']) {
    if (obj[nest] && typeof obj[nest] === 'object') { const v = pick(obj[nest], keys); if (v) return v; }
  }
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
  out.thumbnail = merged.thumbnail || merged.thumb || merged.cover || merged.image || '';
  out.video = pick(merged, ['video', 'nowm', 'no_watermark', 'play', 'wmplay', 'download', 'url', 'dl', 'link', 'hd', 'sd']);
  out.audio = pick(merged, ['audio', 'mp3', 'download', 'url', 'dl', 'link']);
  out.image = pick(merged, ['image', 'photo', 'thumbnail', 'cover', 'url']);
  out.download = out.video || out.audio || pick(merged, ['download', 'url', 'link', 'apk']);
  out.url = out.video || out.audio || out.download || '';
  out._api = apiName;
  out.name = merged.name || merged.app || '';
  out.version = merged.version || merged.ver || '';
  out.apk = merged.apk || merged.download || merged.url || '';
  console.log(`[API] ${apiName} normalized - video: ${out.video ? 'YES' : 'NO'} audio: ${out.audio ? 'YES' : 'NO'} url: ${String(out.url).slice(0, 80)}`);
  return out;
}
async function tryAll(label, tries) {
  for (const t of tries) {
    console.log(`[API] ${label} trying ${t.name}...`);
    try {
      const d = await t.fn();
      if (d && (d.video || d.audio || d.image || d.url || d.download)) { console.log(`[API] ${label} ${t.name} SUCCESS`); return d; }
      console.log(`[API] ${label} ${t.name} FAILED - No media URL in response`);
    } catch (e) { console.log(`[API] ${label} ${t.name} ERROR:`, e.message); }
  }
  throw new Error(`All ${label} APIs failed - Check Panel logs above`);
}
async function tiktok(url) {
  console.log(`[API] TikTok request - URL: ${url}`);
  return tryAll('TikTok', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/tiktok?url=${encodeURIComponent(url)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/tiktok?url=${encodeURIComponent(url)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/tiktok?url=${encodeURIComponent(url)}`), 'Delirius') },
    { name: 'Aswin', fn: async () => norm(await getJSON(`https://aswin-sparky-api.vercel.app/api/tiktok?url=${encodeURIComponent(url)}`), 'Aswin') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/tiktok?url=${encodeURIComponent(url)}`), 'David') },
  ]);
}
async function play(q) {
  console.log(`[API] Play request - Query: ${q}`);
  return tryAll('Play', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/ytmp3?url=${encodeURIComponent(q)}`), 'Keith') },
    { name: 'Keith-Search', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/search/ytmp3?query=${encodeURIComponent(q)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/ytmp3?q=${encodeURIComponent(q)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/ytmp3?q=${encodeURIComponent(q)}`), 'Delirius') },
    { name: 'Aswin', fn: async () => norm(await getJSON(`https://aswin-sparky-api.vercel.app/api/ytmp3?q=${encodeURIComponent(q)}`), 'Aswin') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/ytmp3?q=${encodeURIComponent(q)}`), 'David') },
  ]);
}
async function video(q) {
  console.log(`[API] Video request - Query: ${q}`);
  return tryAll('Video', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/ytmp4?url=${encodeURIComponent(q)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/ytmp4?q=${encodeURIComponent(q)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/ytmp4?q=${encodeURIComponent(q)}`), 'Delirius') },
    { name: 'Aswin', fn: async () => norm(await getJSON(`https://aswin-sparky-api.vercel.app/api/ytmp4?q=${encodeURIComponent(q)}`), 'Aswin') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/ytmp4?q=${encodeURIComponent(q)}`), 'David') },
  ]);
}
async function fb(url) {
  console.log(`[API] FB request - URL: ${url}`);
  return tryAll('FB', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/facebook?url=${encodeURIComponent(url)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/fb?url=${encodeURIComponent(url)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/facebook?url=${encodeURIComponent(url)}`), 'Delirius') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/facebook?url=${encodeURIComponent(url)}`), 'David') },
  ]);
}
async function ig(url) {
  console.log(`[API] IG request - URL: ${url}`);
  return tryAll('IG', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/instagram?url=${encodeURIComponent(url)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/ig?url=${encodeURIComponent(url)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/instagram?url=${encodeURIComponent(url)}`), 'Delirius') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/instagram?url=${encodeURIComponent(url)}`), 'David') },
  ]);
}
async function x(url) {
  console.log(`[API] X request - URL: ${url}`);
  return tryAll('X', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/twitter?url=${encodeURIComponent(url)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/twitter?url=${encodeURIComponent(url)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/twitter?url=${encodeURIComponent(url)}`), 'Delirius') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/twitter?url=${encodeURIComponent(url)}`), 'David') },
  ]);
}
async function apk(q) {
  console.log(`[API] APK request - Query: ${q}`);
  return tryAll('APK', [
    { name: 'Keith', fn: async () => norm(await getJSON(`https://apis-keith.vercel.app/download/apk?query=${encodeURIComponent(q)}`), 'Keith') },
    { name: 'GTech', fn: async () => norm(await getJSON(`https://gtech-api-xtp2.onrender.com/api/apk?q=${encodeURIComponent(q)}`), 'GTech') },
    { name: 'Delirius', fn: async () => norm(await getJSON(`https://delirius-apiofc.vercel.app/download/apk?q=${encodeURIComponent(q)}`), 'Delirius') },
    { name: 'David', fn: async () => norm(await getJSON(`https://apis.davidcyril.name.ng/download/apk?q=${encodeURIComponent(q)}`), 'David') },
  ]);
}
async function ai(prompt) {
  console.log(`[API] AI request - Prompt: ${prompt.slice(0, 80)}`);
  const tries = [
    async () => { const d = await getJSON(`https://apis-keith.vercel.app/ai/gpt?prompt=${encodeURIComponent(prompt)}`); return pick(d, ['result', 'response', 'answer', 'text', 'reply']) || d.result; },
    async () => { const d = await getJSON(`https://delirius-apiofc.vercel.app/ai/gpt?prompt=${encodeURIComponent(prompt)}`); return pick(d, ['result', 'response', 'answer', 'text']); },
    async () => { const d = await getJSON(`https://apis.davidcyril.name.ng/ai/gpt?prompt=${encodeURIComponent(prompt)}`); return pick(d, ['result', 'response', 'answer']); },
  ];
  for (const fn of tries) { try { const r = await fn(); if (r && typeof r === 'string' && r.length > 2) { console.log(`[API] AI SUCCESS`); return r; } } catch (e) { console.log(`[API] AI failed:`, e.message); } }
  throw new Error('AI failed');
}
async function api(type, opts = {}) {
  const t = String(type).toLowerCase();
  console.log(`[API] api() called - type: ${t} opts: ${JSON.stringify(opts).slice(0, 150)}`);
  if (t === 'tiktok') return tiktok(opts.url);
  if (t === 'play' || t === 'ytmp3' || t === 'song') return play(opts.q || opts.url || opts.query);
  if (t === 'video' || t === 'ytmp4' || t === 'ytv') return video(opts.q || opts.url || opts.query);
  if (t === 'fb' || t === 'facebook') return fb(opts.url);
  if (t === 'ig' || t === 'insta' || t === 'instagram') return ig(opts.url);
  if (t === 'x' || t === 'twitter') return x(opts.url);
  if (t === 'apk' || t === 'app') return apk(opts.q || opts.query);
  if (t === 'ai' || t === 'gpt') return ai(opts.prompt || opts.q || opts.text);
  throw new Error(`Unknown API type: ${type}`);
}
module.exports = { api, tiktok, play, video, fb, ig, x, apk, ai, getJSON, norm };
