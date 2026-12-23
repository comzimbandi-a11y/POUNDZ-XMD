const axios = require('axios')
const yts = require('yt-search')
const { cmd } = require('../lib/registry')

const FOOTER = '\n\n🦋*POUNDZ-MD*🦋'

cmd({
pattern: "video",
alias: ["vid", "playvideo", "ytv", "ytmp4"],
desc: "Download YouTube Video (Fast)",
category: "download",
react: "🎬",
filename: __filename
},
async (conn, mek, m, { from, reply, text }) => {

try {

if (!text) {
return reply("❌ Example:\n.video pasoori" + FOOTER)
}

/* 🔍 Search */
const search = await yts(text)

if (!search.videos.length) {
return reply("❌ No video found" + FOOTER)
}

const vid = search.videos[0]

/* 🎨 Preview */

const caption = `
╔ஜ۩▒█ POUNDZ-MD █▒۩ஜ╗
┃🎬 VIDEO FOUND
┃📌 Title: ${vid.title}
┃⏱️ Duration: ${vid.timestamp}
┃⚡ Sending video...
╰━━━━━━━━━━━━━━⊷` + FOOTER

await conn.sendMessage(from,{
image:{url:vid.thumbnail},
caption
},{quoted: mek})

/* 🎥 API */

const api = `https://arslan-apis-v2.vercel.app/download/ytmp4?url=${encodeURIComponent(vid.url)}`

const res = await axios.get(api,{timeout:60000})

if(
!res.data ||
!res.data.status ||
!res.data.result ||
!res.data.result.download ||
!res.data.result.download.url
){
return reply("❌ Video API failed" + FOOTER)
}

const videoUrl = res.data.result.download.url
const title = res.data.result.metadata.title || vid.title

/* 🚀 SEND VIDEO DIRECT */

await conn.sendMessage(from,{
video:{url:videoUrl},
mimetype:"video/mp4",
caption:`🎬 *${title}*` + FOOTER
},{quoted: mek})

}catch(err){

console.log('[POUNDZ] VIDEO ERROR:', err)
reply("❌ Video error" + FOOTER)

}

})

console.log('[POUNDZ] plugins/video.js loaded - VIDEO');
