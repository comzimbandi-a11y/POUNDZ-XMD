// plugins/tools/antidelete.js - POUNDZ-MD - Antidelete DM/PM + Status + AutoSave
const { cmd } = require('../../lib/registry');
const settings = require('../../lib/settings');
const config = require('../../config');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;

// Cache is filled by index.js patch below (Step 2)
if (!global.__poundzMsgCache) global.__poundzMsgCache = new Map();
const cache = global.__poundzMsgCache;
const OWNER_JID = (config.OWNER_NUMBERS?.[0] || '263776196948') + '@s.whatsapp.net';

function isOn(v) { return v === true || v === 'on' || v === 'true' || v === 1; }

// --- This is called from index.js when someone deletes ---
async function handleDelete(conn, deletedKey) {
  try {
    const cached = cache.get(deletedKey.id);
    if (!cached) return;
    const { mek, from } = cached;

    // 1. ANTIDELETE STATUS - status@broadcast
    if (from === 'status@broadcast') {
      if (!isOn(settings.get('antideletestatus'))) return;
      const sender = mek.key.participant || mek.key.remoteJid;
      const type = mek.message?.imageMessage ? 'image' : mek.message?.videoMessage ? 'video' : 'text';
      const caption = box('👁️ DELETED STATUS', [`👤 @${String(sender).split('@')[0]} deleted their status`, `📝 Type: ${type}`, `⏰ Recovered by POUNDZ-MD`]);
      // Send to YOU (owner) - not to status, or WhatsApp bans
      await conn.sendMessage(OWNER_JID, { text: caption, mentions: [sender] }).catch(() => {});
      // Forward the actual status media/text to you
      await conn.sendMessage(OWNER_JID, { forward: mek }).catch(async () => {
        // Fallback: resend content
        if (mek.message?.imageMessage) await conn.sendMessage(OWNER_JID, { image: mek.message.imageMessage }).catch(() => {});
        if (mek.message?.videoMessage) await conn.sendMessage(OWNER_JID, { video: mek.message.videoMessage }).catch(() => {});
        if (mek.message?.conversation) await conn.sendMessage(OWNER_JID, { text: mek.message.conversation }).catch(() => {});
      });
      return;
    }

    // 2. ANTIDELETE DM + GROUP - but NOT if chat is OFF in PM
    // .chat off in PM = botOff in that chat - we respect it
    if (!isOn(settings.get('antidelete'))) return;
    const isGroup = from.endsWith('@g.us');
    // If it's a DM/PM and that chat is muted/off, skip
    try {
      const offChats = settings.get('chatOff') || [];
      if (!isGroup && offChats.includes(from)) return;
    } catch {}

    const sender = mek.key.participant || from;
    const senderNum = String(sender).split('@')[0].split(':')[0];
    const where = isGroup ? 'Group' : 'DM / PM';

    // Where to send recovered message: back to same chat + also to owner if DM
    const targets = [from];
    if (!isGroup && from !== OWNER_JID) targets.push(OWNER_JID); // DM delete -> also alert you

    for (const target of targets) {
      await conn.sendMessage(target, {
        text: box('🗑️ ANTIDELETE', [
          `👤 @${senderNum} deleted a message`,
          `💬 Chat: ${where}`,
          `👇 Recovered message below:`
        ]),
        mentions: [sender]
      }).catch(() => {});
      // Forward original
      await conn.sendMessage(target, { forward: mek }).catch(() => {});
    }
  } catch (e) { console.log('[ANTIDELETE] Failed:', e.message); }
}
global.handleAntidelete = handleDelete;

// --- AUTOSAVE STATUS: save every status to you, even if NOT deleted ---
async function handleStatusSave(conn, mek) {
  try {
    if (!isOn(settings.get('autosavestatus'))) return;
    if (mek.key.remoteJid !== 'status@broadcast') return;
    // Don't save your own status
    if (mek.key.fromMe) return;
    const sender = mek.key.participant;
    // Forward status to owner DM
    await conn.sendMessage(OWNER_JID, { forward: mek }).catch(() => {});
    console.log(`[AUTOSAVE] Saved status from ${sender}`);
  } catch {}
}
global.handleStatusSave = handleStatusSave;

// --- COMMANDS ---
cmd({ pattern: 'antidelete', alias: ['antidel', 'ad'], desc: 'Antidelete on/off', category: 'tools' }, async (ctx) => {
  const arg = (ctx.args[0] || '').toLowerCase();
  if (arg === 'on') { settings.set('antidelete', 'on'); return ctx.reply(box('🗑️ ANTIDELETE', [`✅ Antidelete ON`, `📍 Works in: DM + PM + Groups`, `❌ Deleted messages will be recovered`])); }
  if (arg === 'off') { settings.set('antidelete', 'off'); return ctx.reply(box('🗑️ ANTIDELETE', [`❌ Antidelete OFF`])); }
  return ctx.reply(box('🗑️ ANTIDELETE', [`📌 Usage:`, `.antidelete on`, `.antidelete off`, `📍 Current: ${isOn(settings.get('antidelete')) ? 'ON ✅' : 'OFF ❌'}`]));
});

cmd({ pattern: 'antideletestatus', alias: ['antidelstatus', 'ads'], desc: 'Antidelete Status', category: 'tools' }, async (ctx) => {
  const arg = (ctx.args[0] || '').toLowerCase();
  if (arg === 'on') { settings.set('antideletestatus', 'on'); return ctx.reply(box('👁️ ANTIDELETE STATUS', [`✅ ON - Deleted statuses will be sent to you`])); }
  if (arg === 'off') { settings.set('antideletestatus', 'off'); return ctx.reply(box('👁️ ANTIDELETE STATUS', [`❌ OFF`])); }
  return ctx.reply(box('👁️ ANTIDELETE STATUS', [`📌 .antideletestatus on / off`, `📍 Current: ${isOn(settings.get('antideletestatus')) ? 'ON ✅' : 'OFF ❌'}`]));
});

cmd({ pattern: 'autosavestatus', alias: ['savestatus', 'autostatus'], desc: 'Auto Save Status', category: 'tools' }, async (ctx) => {
  const arg = (ctx.args[0] || '').toLowerCase();
  if (arg === 'on') { settings.set('autosavestatus', 'on'); return ctx.reply(box('💾 AUTOSAVE STATUS', [`✅ ON - All statuses will be forwarded to your DM`, `⚠️ This can spam your DM if many contacts post`])); }
  if (arg === 'off') { settings.set('autosavestatus', 'off'); return ctx.reply(box('💾 AUTOSAVE STATUS', [`❌ OFF`])); }
  return ctx.reply(box('💾 AUTOSAVE STATUS', [`📌 .autosavestatus on / off`, `📍 Current: ${isOn(settings.get('autosavestatus')) ? 'ON ✅' : 'OFF ❌'}`]));
});

// .chat off in PM - turn bot OFF in that DM only
cmd({ pattern: 'chat', alias: ['chatoff', 'chaton'], desc: 'Chat off/on in PM', category: 'tools' }, async (ctx) => {
  const arg = (ctx.args[0] || '').toLowerCase();
  if (ctx.isGroup) return ctx.reply(box('💬 CHAT', [`❌ .chat off only works in DM / PM, not groups`, `📌 Use .bot off for groups`]));
  let offChats = settings.get('chatOff') || [];
  if (arg === 'off') {
    if (!offChats.includes(ctx.from)) offChats.push(ctx.from);
    settings.set('chatOff', offChats);
    return ctx.reply(box('💬 CHAT OFF', [`❌ Bot OFF in this DM`, `📌 Antidelete also paused here`, `✅ To turn back: .chat on`]));
  }
  if (arg === 'on') {
    offChats = offChats.filter(c => c !== ctx.from);
    settings.set('chatOff', offChats);
    return ctx.reply(box('💬 CHAT ON', [`✅ Bot ON in this DM`]));
  }
  return ctx.reply(box('💬 CHAT', [`📌 .chat off - Bot stops replying in this DM`, `📌 .chat on - Bot replies again`]));
});

console.log('[POUNDZ] antidelete.js loaded - antidelete + status + autosave');
