const { cmd } = require('../lib/registry');
const axios = require('axios');

const FOOTER = '\n\n🦋*POUNDZ-MD*🦋';

cmd({
  pattern: "apk",
  alias: ["app", "playstore", "application"],
  react: "☺️",
  desc: "Download APK via Aptoide",
  category: "download",
  use: ".apk <name>",
  filename: __filename
}, async (conn, mek, m, { from, reply, text }) => {
  try {
    const q = text;
    if (!q) return reply(`*POUNDZ-MD* ✨\n\nWhich APK do you want, bro? 🤔\n\nUsage:\n.apk WhatsApp\n.apk TikTok\n.apk CapCut` + FOOTER);

    const apiUrl = `http://ws75.aptoide.com/api/7/apps/search/query=${encodeURIComponent(q)}/limit=1`;
    const { data } = await axios.get(apiUrl);

    if (!data || !data.datalist || !data.datalist.list.length) {
      return reply(`*POUNDZ-MD* 😔\n\nAPK not found for *${q}*, bro. Try another name.` + FOOTER);
    }

    const app = data.datalist.list[0];
    const appSize = (app.size / 1048576).toFixed(2);

    let caption = `*╭━━━〔 🦋 APK INFO 🦋 〕━━━┈⊷*
*┃ 🦋 NAME: ${app.name.toUpperCase()}*
*┃ 📦 SIZE : ${appSize} MB*
*┃ 📦 PACK : ${app.package.toUpperCase()}*
*┃ 📦 VER : ${app.file.vername}*
*╰━━━━━━━━━━━━━━━┈⊷*` + FOOTER;

    await conn.sendMessage(from, { image: { url: app.icon }, caption }, { quoted: mek });

    await conn.sendMessage(from, {
      document: { url: app.file.path || app.file.path_alt },
      mimetype: "application/vnd.android.package-archive",
      fileName: `${app.name.toUpperCase()}.apk`
    }, { quoted: mek });

    try { await conn.sendMessage(from, { react: { text: "😍", key: mek.key } }); } catch {}
  } catch (err) {
    console.log('[POUNDZ] APK ERROR:', err);
    reply(`*POUNDZ-MD* 😭\n\n*ERROR:* Try again, bro!` + FOOTER);
  }
});

console.log('[POUNDZ] plugins/apk.js loaded - APK');
