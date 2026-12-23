const { cmd } = require('../lib/registry');
const axios = require('axios');

const FOOTER = '\n\n🦋*POUNDZ-MD*🦋';

cmd({
  pattern: "fb",
  react: "☺️",
  alias: ["facebook", "fbdl"],
  desc: "Download Facebook Video",
  category: "download",
  filename: __filename
}, async (conn, mek, m, { from, text, reply }) => {
  try {
    const q = text;
    if (!q) return reply(`*POUNDZ-MD* ✨\n\nWhich Facebook video, bro? 🤔\n\nCopy Facebook video link, then:\n.fb <facebook video link>\n\nExample:\n.fb https://www.facebook.com/share/v/...` + FOOTER);

    const apiUrl = `https://movanest.xyz/v2/fbdown?url=${encodeURIComponent(q)}`;
    const res = await axios.get(apiUrl);
    const data = res.data;

    // 🔎 API status check
    if (data.status !== true) {
      return reply(`*POUNDZ-MD* 😢\n\nAPI ERROR, bro. Try again later.` + FOOTER);
    }

    // 🔎 Results check
    if (!Array.isArray(data.results) || data.results.length === 0) {
      return reply(`*POUNDZ-MD* 🥺\n\nFacebook video not found, bro. Check link.` + FOOTER);
    }

    const result = data.results[0];

    // 🎥 Quality selection (API ke mutabiq)
    const videoUrl = result.hdQualityLink
      ? result.hdQualityLink
      : result.normalQualityLink;

    if (!videoUrl) {
      return reply(`*POUNDZ-MD* ☺️\n\nPlease send only Facebook video link, bro.` + FOOTER);
    }

    // 📝 Caption API data se
    const caption = `*🦋 FB VIDEO 🦋*
*⏱️ TIME : ${result.duration}*
*👤 CREATOR : ${data.creator}*` + FOOTER;

    await conn.sendMessage(
      from,
      {
        video: { url: videoUrl },
        mimetype: "video/mp4",
        caption: caption
      },
      { quoted: mek }
    );

  } catch (err) {
    console.log('[POUNDZ] FB ERROR:', err);
    reply("❌ Error, bro. Try again." + FOOTER);
  }
});

console.log('[POUNDZ] plugins/fb.js loaded - FB');
