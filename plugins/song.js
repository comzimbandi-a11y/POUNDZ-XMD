const { cmd } = require('../lib/registry');
const fetch = require('node-fetch');
const yts = require('yt-search');
const axios = require('axios');

const FOOTER = '\n\n🦋*POUNDZ-MD*🦋';

cmd({
pattern: "song",
alias: ["ytmp3", "play", "mp3", "gana", "music", "audio"],
react: "🎵",
desc: "YouTube search & MP3 play",
category: "download",
use: ".play ",
filename: __filename
},
async (conn, mek, m, { from, args, reply }) => {

try {

const query = args.join(" ");
if (!query) return reply("❌ Please Provide Me A song Query or Link" + FOOTER);

await conn.sendMessage(from, { react: { text: "⏳", key: m.key } });

/* 🔍 YouTube Search */
const search = await yts(query);

if (!search.videos || !search.videos.length) {
return reply("❌ No result Found" + FOOTER);
}

const video = search.videos[0];

/* 🎧 MP3 API */
const apiUrl = `https://arslan-apis-v2.vercel.app/download/ytmp4?url=${video.url}`;

const res = await axios.get(apiUrl, { timeout: 60000 });

if (
 !res.data ||
 !res.data.status ||
 !res.data.result ||
 !res.data.result.download ||
 !res.data.result.download.url
) {
 return reply("❌ Audio Not Generated" + FOOTER);
}

const dlUrl = res.data.result.download.url;
const meta = res.data.result.metadata;
const quality = res.data.result.download.quality || "128kbps";

/* 🎵 SEND AUDIO */
await conn.sendMessage(from, {
audio: { url: dlUrl },
mimetype: "audio/mpeg",
ptt: false,
fileName: `${meta.title || "song"}.mp3`,
caption:
`🎵 *${meta.title || "Unknown Title"}*\n` +
`🎚️ Quality: ${quality}` + FOOTER,
contextInfo: {
externalAdReply: {
title: meta.title
? meta.title.substring(0, 40)
: "YouTube Song",
body: "▶︎ •၊၊||၊|။||||။‌‌‌‌‌၊|• ★彡POUNDZ-MD-BEATS彡★",
thumbnailUrl: video.thumbnail,
sourceUrl: video.url,
mediaType: 1,
renderLargerThumbnail: true
}
}
}, { quoted: mek });

await conn.sendMessage(from, { react: { text: "✅", key: mek.key } });

} catch (err) {

console.error("[POUNDZ] PLAY ERROR:", err);

reply("❌ Error Found Please Try Later" + FOOTER);

await conn.sendMessage(from, { react: { text: "❌", key: mek.key } });

}

});

cmd({
  pattern: 'video1',
  alias: ["vid", "ytv"],
  desc: "Download YouTube Video",
  category: 'download',
  react: '🪄',
  filename: __filename
}, async (conn, mek, m, {
  from,
  text: q,
  reply
}) => {
  try {
    if (!q) {
      return reply("Please provide a YouTube link or search query.\n\nExample: .video Pasoori" + FOOTER);
    }
    let videoUrl;
    if (q.includes("youtube.com") || q.includes('youtu.be')) {
      videoUrl = q;
    } else {
      let search = await yts(q);
      if (!search || !search.videos || search.videos.length === 0) {
        return reply("No results found." + FOOTER);
      }
      videoUrl = search.videos[0].url;
    }
    let res = await fetch("https://gtech-api-xtp1.onrender.com/api/video/yt?apikey=APIKEY&url=" + encodeURIComponent(videoUrl));
    let data = await res.json();
    if (!data.status) {
      return reply("Failed to fetch video." + FOOTER);
    }
    let {
      video_url_hd,
      video_url_sd
    } = data.result.media;
    let finalUrl = video_url_hd !== "No HD video URL available" ? video_url_hd : video_url_sd;
    if (!finalUrl || finalUrl.includes('No')) {
      return reply("No downloadable video found." + FOOTER);
    }
    await conn.sendMessage(from, {
      video: {
        url: finalUrl
      },
      caption: `🎬 *POUNDZ-MD* ✨` + FOOTER
    }, {
      quoted: mek
    });
  } catch (e) {
    reply("Error while fetching video." + FOOTER);
    console.log('[POUNDZ] VIDEO1 ERROR:', e);
  }
});

console.log('[POUNDZ] plugins/song.js loaded - SONG + VIDEO1');
