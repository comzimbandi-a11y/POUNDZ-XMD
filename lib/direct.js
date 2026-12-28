// lib/direct.js - NO API ENGINE - FIXED - execFile + binary safe
const { execFile } = require('child_process');
const axios = require('axios');
const cheerio = require('cheerio');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36';
const HEADERS = { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9' };

async function ytSearch(q) {
  try {
    const { data } = await axios.get(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, { headers: HEADERS, timeout: 20000 });
    const m = [...String(data).matchAll(/"videoId":"([^"]+)".*?"title":\{"runs":\[\{"text":"([^"]+)"/g)];
    if (m.length) return m.slice(0, 5).map(x => ({ title: x[2], url: `https://youtu.be/${x[1]}` }));
    // Fallback - second pattern if YouTube changes layout
    const m2 = [...String(data).matchAll(/\/watch\?v=([a-zA-Z0-9_-]{11})/g)];
    const seen = new Set(); const out = [];
    for (const x of m2) { if (!seen.has(x[1])) { seen.add(x[1]); out.push({ title: q, url: `https://youtu.be/${x[1]}` }); } if (out.length >= 5) break; }
    return out;
  } catch (e) { console.log('[direct] ytSearch failed:', e.message); return []; }
}

function ytdlp(url, audioOnly = true) {
  return new Promise((res, rej) => {
    // execFile = NO shell, no injection, URL with & ? safe
    const args = audioOnly
      ? ['-x', '--audio-format', 'mp3', '--audio-quality', '0', '-o', '-', '--no-playlist', url]
      : ['-f', 'mp4[height<=720]/best[height<=720]/best', '-o', '-', '--no-playlist', url];
    execFile('yt-dlp', args, { maxBuffer: 100 * 1024 * 1024, timeout: 120000, encoding: 'buffer' }, (e, stdout, stderr) => {
      if (e) return rej(new Error('yt-dlp failed: ' + (stderr ? String(stderr).slice(0, 200) : e.message)));
      if (!stdout || stdout.length < 5000) return rej(new Error('yt-dlp gave empty file'));
      res(Buffer.from(stdout));
    });
  });
}

async function lyricsDl(song) {
  try {
    const { data } = await axios.get(`https://genius.com/search?q=${encodeURIComponent(song)}`, { headers: HEADERS, timeout: 15000 });
    const $ = cheerio.load(data); const link = $('.mini_card').first().attr('href'); if (!link) return null;
    const p = await axios.get(link, { headers: HEADERS, timeout: 15000 }); const $$ = cheerio.load(p.data);
    return $$('[data-lyrics-container="true"]').text().trim() || null;
  } catch { return null; }
}

async function sunoDl(url) {
  try {
    const { data } = await axios.get(url, { headers: HEADERS, timeout: 15000 });
    const s = String(data);
    const m = s.match(/(https:\/\/[^"'\s]+\.mp3[^"'\s]*)/) || s.match(/audio_url":"([^"]+)"/);
    return m ? m[1] : null;
  } catch { return null; }
}

async function eplTable() {
  try {
    const { data } = await axios.get('https://www.bbc.com/sport/football/premier-league/table', { headers: HEADERS, timeout: 15000 });
    const $ = cheerio.load(data); const out = [];
    $('tbody tr').slice(0, 10).each((i, el) => { const team = $(el).find('td').eq(1).text().trim(); const pts = $(el).find('td').eq(9).text().trim(); if (team) out.push(`${i + 1}. ${team} - ${pts}pts`); });
    return out.join('\n') || 'No table found';
  } catch { return 'No table found - try again later'; }
}

module.exports = { ytSearch, ytdlp, lyricsDl, sunoDl, eplTable, HEADERS };
