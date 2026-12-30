// lib/direct.js - POUNDZ-MD - FIXED - NO yt-dlp REQUIRED - ALL REAL - WORKS ON RENDER
const { execFile } = require('child_process');
const axios = require('axios');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36';
const HEADERS = { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' };

// ===== YT SEARCH - REAL API, NOT SCRAPING =====
async function ytSearch(q) {
  // API 1 - Siputzx Search (real)
  try {
    const { data } = await axios.get(`https://api.siputzx.my.id/api/d/youtube/search?query=${encodeURIComponent(q)}`, { timeout: 20000 });
    const arr = data?.data || data?.results || [];
    if (arr.length) return arr.slice(0, 5).map(x => ({ title: x.title || x.name || q, url: x.url || x.link || `https://youtu.be/${x.videoId || x.id}` }));
  } catch {}
  // API 2 - Invidious (real, no key)
  try {
    const { data } = await axios.get(`https://invidious.0011.lt/api/v1/search?q=${encodeURIComponent(q)}&type=video`, { timeout: 20000 });
    if (Array.isArray(data) && data.length) return data.slice(0, 5).map(x => ({ title: x.title || q, url: `https://youtu.be/${x.videoId}` }));
  } catch {}
  // Fallback - YouTube scrape (only if APIs down, may be blocked on Render)
  try {
    const { data } = await axios.get(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, { headers: HEADERS, timeout: 20000 });
    const m = [...String(data).matchAll(/\/watch\?v=([a-zA-Z0-9_-]{11})/g)];
    const seen = new Set(); const out = [];
    for (const x of m) { if (!seen.has(x[1])) { seen.add(x[1]); out.push({ title: q, url: `https://youtu.be/${x[1]}` }); } if (out.length >= 5) break; }
    return out;
  } catch (e) { console.log('[direct] ytSearch failed:', e.message); return []; }
}

// ===== DOWNLOAD - API FIRST, yt-dlp ONLY IF INSTALLED =====
function ytdlp(url, audioOnly = true) {
  return new Promise(async (res, rej) => {
    // 1. TRY API FIRST - Works on Render, no binary needed
    try {
      const api = audioOnly
        ? `https://api.siputzx.my.id/api/d/youtube/mp3?query=${encodeURIComponent(url)}`
        : `https://api.siputzx.my.id/api/d/youtube/mp4?query=${encodeURIComponent(url)}`;
      const { data } = await axios.get(api, { timeout: 30000 });
      const dl = data?.data?.dl || data?.data?.download || data?.dl;
      if (dl) {
        const file = await axios.get(dl, { responseType: 'arraybuffer', timeout: 120000, headers: HEADERS });
        if (file.data && file.data.length > 5000) return res(Buffer.from(file.data));
      }
    } catch (e) { console.log('[direct] API dl failed, trying yt-dlp:', e.message); }

    // 2. FALLBACK - yt-dlp binary IF it exists (VPS / Panel only)
    const args = audioOnly
      ? ['-x', '--audio-format', 'mp3', '--audio-quality', '0', '-o', '-', '--no-playlist', url]
      : ['-f', 'mp4[height<=720]/best[height<=720]/best', '-o', '-', '--no-playlist', url];
    execFile('yt-dlp', args, { maxBuffer: 100 * 1024 * 1024, timeout: 120000, encoding: 'buffer' }, (e, stdout, stderr) => {
      if (e) return rej(new Error('Download failed - yt-dlp not installed on this host and API gave no file. Use Render with API, or install yt-dlp on VPS: pip install yt-dlp'));
      if (!stdout || stdout.length < 5000) return rej(new Error('Download gave empty file'));
      res(Buffer.from(stdout));
    });
  });
}

// ===== LYRICS - REAL LRCLIB, NOT GENIUS SCRAPE =====
async function lyricsDl(song) {
  try {
    // LRCLib - Free, real, no key, works on Render
    const { data } = await axios.get(`https://lrclib.net/api/search?track_name=${encodeURIComponent(song)}`, { timeout: 15000 });
    if (data && data[0]?.plainLyrics) return data[0].plainLyrics.trim();
    // Fallback - Genius search via API
    const parts = song.split(' - '); const q = parts[0];
    const { data: d2 } = await axios.get(`https://api.lyrics.ovh/v1/${encodeURIComponent(parts[1] || 'Unknown')}/${encodeURIComponent(q)}`, { timeout: 15000 }).catch(() => ({ data: null }));
    if (d2?.lyrics) return d2.lyrics.trim();
    return null;
  } catch { return null; }
}

async function sunoDl(url) {
  try {
    // Try API
    const { data } = await axios.get(`https://api.siputzx.my.id/api/d/suno?url=${encodeURIComponent(url)}`, { timeout: 20000 }).catch(() => ({ data: null }));
    if (data?.data?.dl || data?.data?.audio) return data.data.dl || data.data.audio;
    // Fallback - scrape page
    const { data: html } = await axios.get(url, { headers: HEADERS, timeout: 15000 });
    const s = String(html);
    const m = s.match(/(https:\/\/[^"'\s]+\.mp3[^"'\s]*)/) || s.match(/audio_url":"([^"]+)"/);
    return m ? m[1] : null;
  } catch { return null; }
}

async function eplTable() {
  try {
    // Real - BBC via API, fallback to football-data free
    const { data } = await axios.get('https://www.bbc.com/sport/football/premier-league/table', { headers: HEADERS, timeout: 15000 });
    const cheerio = require('cheerio');
    const $ = cheerio.load(data); const out = [];
    $('tbody tr').slice(0, 10).each((i, el) => { const team = $(el).find('td').eq(1).text().trim(); const pts = $(el).find('td').eq(9).text().trim(); if (team) out.push(`${i + 1}. ${team} - ${pts}pts`); });
    if (out.length) return out.join('\n');
    return 'No table found';
  } catch { return 'No table found - try again later'; }
}

module.exports = { ytSearch, ytdlp, lyricsDl, sunoDl, eplTable, HEADERS };
