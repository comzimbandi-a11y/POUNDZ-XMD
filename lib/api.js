// lib/api.js - POUNDZ-MD - ONE API FOR ALL - v1.0.1
// ALL download commands use THIS file only
// To change API, edit BASES below - 1 place

const BASES = [
  'https://apis.davidcyril.name.ng',
  'https://api.davidcyril.tech',
  'https://apis.davidcyril.tech'
];

// ✅ Try all bases - if 1 is down, try next
async function tryApi(path, timeout = 15000) {
  for (const base of BASES) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeout);
      const res = await fetch(base + path, { signal: ctrl.signal }).then(r => r.json()).catch(() => null);
      clearTimeout(t);
      if (res && (res.result || res.url || res.download || res.status === true || res.success)) return res;
      if (res && !res.error) return res;
    } catch (e) {
      console.log(`[POUNDZ API] ${base} failed:`, e.message);
    }
  }
  return null;
}

// ✅ ALL DOWNLOAD TYPES - ONE FUNCTION
async function getDownload(type, query) {
  const q = encodeURIComponent(query);
  if (type === 'ytmp3') return await tryApi(`/ytmp3?url=${q}`);
  if (type === 'ytmp4') return await tryApi(`/ytmp4?url=${q}`);
  if (type === 'yts') return await tryApi(`/yts?query=${q}`);
  if (type === 'apk') return await tryApi(`/apk?query=${q}`);
  if (type === 'tiktok') return await tryApi(`/tiktok?url=${q}`);
  if (type === 'facebook') return await tryApi(`/facebook?url=${q}`);
  if (type === 'instagram') return await tryApi(`/instagram?url=${q}`);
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
  }
  return obj.result?.download || obj.result?.url || obj.url || obj.download || null;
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

// ✅ API Health - for .apistatus
async function checkApi() {
  const tests = [
    { name: 'YT Search', type: 'yts', query: 'faded' },
    { name: 'YT MP3', type: 'ytmp3', query: 'faded' },
    { name: 'APK', type: 'apk', query: 'whatsapp' },
    { name: 'TikTok', type: 'tiktok', query: 'https://vt.tiktok.com/ZSxxx/' },
    { name: 'Facebook', type: 'facebook', query: 'https://fb.watch/xxx' },
    { name: 'Instagram', type: 'instagram', query: 'https://instagram.com/reel/xxx' }
  ];
  const results = [];
  for (const t of tests) {
    const start = Date.now();
    const res = await getDownload(t.type, t.query);
    const ok = !!pick(res, ['download', 'url', 'video', 'audio']) || !!res?.result;
    results.push({ name: t.name, ok, ms: Date.now() - start });
  }
  return results;
}

module.exports = { BASES, tryApi, getDownload, pick, details, checkApi };
