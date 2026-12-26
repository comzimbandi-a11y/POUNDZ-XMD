// lib/api.js - POUNDZ-MD - ONE API FOR ALL - FINAL - KHAN PRIMARY
// ALL download commands use THIS file only
const axios = require('axios');

// ✅ KHAN PRIMARY, DAVID BACKUP - Per-type endpoints (KHAN has different paths per type)
const KHAN = {
  KEITH: 'https://apis-keith.vercel.app',
  GTECH: 'https://gtech-api-xtp1.onrender.com',
  DELIRIUS: 'https://delirius-apiofc.vercel.app',
  ASWIN: 'https://api-aswin-sparky.koyeb.app',
};
const DAVID_BASES = [
  'https://apis.davidcyril.tech',
  'https://apis.davidcyril.name.ng',
  'https://api.davidcyril.tech'
];
const BASES = [KHAN.KEITH, KHAN.GTECH, KHAN.DELIRIUS, KHAN.ASWIN, ...DAVID_BASES];

// ✅ Try URLs in order - KHAN first, David backup
async function tryApiUrls(urls, timeout = 20000) {
  const list = Array.isArray(urls) ? urls : [urls];
  for (const url of list) {
    try {
      const { data } = await axios.get(url, { timeout, headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!data || data.error) continue;
      if (data.result || data.data || data.download || data.url || data.status === true || data.success === true) return data;
    } catch (e) { console.log(`[POUNDZ API] ${url.split('?')[0]} failed:`, e.message); }
  }
  return null;
}
// Back-compat: tryApi(path) tries David bases for that path
async function tryApi(path, timeout = 20000) {
  return tryApiUrls(DAVID_BASES.map(b => b + path), timeout);
}

// ✅ ALL DOWNLOAD TYPES - KHAN FIRST
async function getDownload(type, query) {
  const q = encodeURIComponent(query);
  if (type === 'ytmp3') return await tryApiUrls([`${KHAN.KEITH}/download/dlmp3?url=${q}`, ...DAVID_BASES.map(b => `${b}/download/ytmp3?url=${q}`)], 40000);
  if (type === 'ytmp4') return await tryApiUrls([`${KHAN.GTECH}/api/video/yt?apikey=APIKEY&url=${q}`, ...DAVID_BASES.map(b => `${b}/download/ytmp4?url=${q}`)], 40000);
  if (type === 'yts') return await tryApiUrls(DAVID_BASES.map(b => `${b}/search/youtube?query=${q}`));
  if (type === 'apk') return await tryApiUrls(DAVID_BASES.map(b => `${b}/download/apk?appName=${q}`));
  if (type === 'tiktok') return await tryApiUrls([`${KHAN.DELIRIUS}/download/tiktok?url=${q}`, ...DAVID_BASES.map(b => `${b}/download/tiktokv2?url=${q}`)]);
  if (type === 'facebook') return await tryApiUrls([`${KHAN.DELIRIUS}/download/facebook?url=${q}`, ...DAVID_BASES.map(b => `${b}/download/facebook?url=${q}`)]);
  if (type === 'instagram') return await tryApiUrls([`${KHAN.ASWIN}/api/downloader/igdl?url=${q}`, ...DAVID_BASES.map(b => `${b}/download/instagram?url=${q}`)]);
  if (type === 'ai') return await tryApiUrls([`${KHAN.KEITH}/ai/gpt?q=${q}`, `${DAVID_BASES[0]}/ai/chatbot?query=${q}`, `${DAVID_BASES[0]}/ai/gpt?text=${q}`]);
  if (type === 'weather') return await tryApiUrls(DAVID_BASES.map(b => `${b}/weather?city=${q}`));
  if (type === 'news') return await tryApiUrls(DAVID_BASES.map(b => `${b}/news`));
  if (type === 'crypto') return await tryApiUrls(DAVID_BASES.map(b => `${b}/crypto`));
  return null;
}

// ✅ Pick download link - KHAN formats first
function pick(obj, keys) {
  if (!obj) return null;
  if (typeof obj === 'string' && obj.startsWith('http')) return obj;
  if (obj.result?.data?.downloadUrl) return obj.result.data.downloadUrl;
  if (obj.result?.media?.video_url_hd && obj.result.media.video_url_hd !== 'No HD video URL available') return obj.result.media.video_url_hd;
  if (obj.result?.media?.video_url_sd && obj.result.media.video_url_sd !== 'No SD video URL available') return obj.result.media.video_url_sd;
  if (Array.isArray(obj.data?.meta?.media)) { const v = obj.data.meta.media.find(m => m.type === 'video'); if (v?.url) return v.url; }
  if (Array.isArray(obj.result?.meta?.media)) { const v = obj.result.meta.media.find(m => m.type === 'video'); if (v?.url) return v.url; }
  if (Array.isArray(obj.result?.data) && obj.result.data[0]?.url) return obj.result.data[0].url;
  if (Array.isArray(obj.data) && obj.data[0]?.url) return obj.data[0].url;
  for (const k of (keys || [])) {
    if (obj[k]) return obj[k];
    if (obj.result?.[k]) return obj.result[k];
    if (obj.result?.download?.[k]) return obj.result.download[k];
    if (obj.download?.[k]) return obj.download[k];
  }
  return obj.result?.download_url || obj.result?.downloadUrl || obj.result?.download || obj.result?.url || obj.url || obj.download || null;
}

// ✅ Details - handle KHAN formats too
function details(res, query) {
  const r = res?.result || res || {};
  const media = r.media || {};
  return {
    title: r.title || r.data?.title || media.title || r.name || query,
    author: r.author || r.channel || r.uploader || r.artist || r.data?.author?.nickname || 'Unknown',
    duration: r.duration || r.length || 'Unknown',
    views: r.views || r.viewCount || 'Unknown',
    size: r.size || r.filesize || 'Unknown',
    quality: r.quality || 'HD',
    thumbnail: r.thumbnail || r.thumb || r.image || null,
    likes: r.likes || r.likeCount || 'Unknown'
  };
}

// ✅ API Health - KHAN + David, OK only if real download link found
async function checkApi() {
  const tests = [
    { name: 'KHAN Keith MP3', type: 'ytmp3', query: 'https://youtu.be/dQw4w9WgXcQ', needLink: true },
    { name: 'KHAN GTech MP4', type: 'ytmp4', query: 'https://youtu.be/dQw4w9WgXcQ', needLink: true },
    { name: 'KHAN Delirius TikTok', type: 'tiktok', query: 'https://www.tiktok.com/@tiktok/video/7186548894274243846', needLink: false },
    { name: 'KHAN Aswin IG', type: 'instagram', query: 'https://www.instagram.com/reel/C1234567890/', needLink: false },
    { name: 'YT Search', type: 'yts', query: 'faded', needLink: false },
    { name: 'APK', type: 'apk', query: 'whatsapp', needLink: false },
  ];
  const results = [];
  for (const t of tests) {
    const start = Date.now();
    const res = await getDownload(t.type, t.query);
    const ok = t.needLink ? !!pick(res) : !!res;
    results.push({ name: t.name, ok, ms: Date.now() - start });
  }
  return results;
}

module.exports = { BASES, KHAN, DAVID_BASES, tryApi, tryApiUrls, getDownload, pick, details, checkApi };
