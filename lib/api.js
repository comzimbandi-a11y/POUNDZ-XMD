// lib/api.js - POUNDZ-MD - ONE API FOR ALL - FINAL
// ALL download commands use THIS file only
// ✅ FIXED endpoints - Matches REAL DavidCyril API from .apistatus

const BASES = [
  'https://apis.davidcyril.name.ng',
  'https://api.davidcyril.tech',
  'https://apis.davidcyril.tech'
];

// ✅ Try all bases - if 1 is down, try next
async function tryApi(path, timeout = 20000) {
  for (const base of BASES) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeout);
      const res = await fetch(base + path, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0' } }).then(r => r.json()).catch(() => null);
      clearTimeout(t);
      if (res && (res.result || res.url || res.download || res.status === true || res.success)) return res;
      if (res && !res.error) return res;
    } catch (e) {
      console.log(`[POUNDZ API] ${base} failed:`, e.message);
    }
  }
  return null;
}

// ✅ ALL DOWNLOAD TYPES - REAL DavidCyril endpoints
async function getDownload(type, query) {
  const q = encodeURIComponent(query);
  if (type === 'ytmp3') return await tryApi(`/download/ytmp3?url=${q}`);
  if (type === 'ytmp4') return await tryApi(`/download/ytmp4?url=${q}`);
  if (type === 'yts') return await tryApi(`/search/youtube?query=${q}`);
  if (type === 'apk') return await tryApi(`/download/apk?appName=${q}`);
  if (type === 'tiktok') return await tryApi(`/download/tiktokv2?url=${q}`);
  if (type === 'facebook') return await tryApi(`/download/facebook?url=${q}`);
  if (type === 'instagram') return await tryApi(`/download/instagram?url=${q}`);
  if (type === 'ai') return await tryApi(`/ai?query=${q}`);
  if (type === 'weather') return await tryApi(`/weather?city=${q}`);
  if (type === 'news') return await tryApi(`/news`);
  if (type === 'crypto') return await tryApi(`/crypto`);
  return null;
}

// ✅ Pick download link from any API format
function pick(obj, keys) {
  if (!obj) return null;
  for (const k of keys) {
    if (obj[k]) return obj[k];
    if (obj.result?.[k]) return obj.result[k];
    if (obj.result?.download?.[k]) return obj.result.download[k];
    if (obj.download?.[k]) return obj.download[k];
  }
  return obj.result?.download || obj.result?.url || obj.url || obj.download || obj.result?.downloadUrl || null;
}

// ✅ Details for ALL downloads - Title, Author, Duration, Views, Likes, Size, Quality
function details(res, query) {
  const r = res?.result || res || {};
  return {
    title: r.title || r.name || query,
    author: r.author || r.channel || r.uploader || r.artist || 'Unknown',
    duration: r.duration || r.length || 'Unknown',
    views: r.views || r.viewCount || 'Unknown',
    size: r.size || r.filesize || 'Unknown',
    quality: r.quality || 'HD',
    thumbnail: r.thumbnail || r.thumb || r.image || null,
    likes: r.likes || r.likeCount || 'Unknown'
  };
}

// ✅ API Health - for .apistatus - FIXED: Checks if API responds, not fake video ID
async function checkApi() {
  const tests = [
    { name: 'YT Search', type: 'yts', query: 'faded' },
    { name: 'YT MP3', type: 'ytmp3', query: 'https://youtu.be/dQw4w9WgXcQ' },
    { name: 'APK', type: 'apk', query: 'whatsapp' },
    { name: 'TikTok', type: 'tiktok', query: 'https://www.tiktok.com/@tiktok/video/7186548894274243846' },
    { name: 'Facebook', type: 'facebook', query: 'https://www.facebook.com/reel/1234567890123456' },
    { name: 'Instagram', type: 'instagram', query: 'https://www.instagram.com/reel/C1234567890/' }
  ];
  const results = [];
  for (const t of tests) {
    const start = Date.now();
    const res = await getDownload(t.type, t.query);
    // ✅ FIXED: OK if API responded at all, not only if download link found
    const ok = !!res;
    results.push({ name: t.name, ok, ms: Date.now() - start });
  }
  return results;
}

module.exports = { BASES, tryApi, getDownload, pick, details, checkApi };
