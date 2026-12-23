// POUNDZ-MD - Auto Join Group + Follow Channel after connect
const FOOTER = '\n\n🦋*POUNDZ-MD*🦋';
const GROUP_CODE = 'L56Q8asDM390l86OPqOxHJ';
const GROUP_LINK = 'https://chat.whatsapp.com/' + GROUP_CODE;
const CHANNEL = 'https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t';

async function autoJoin(conn) {
  try {
    console.log('[POUNDZ] Auto Join: Trying to join group...');

    // 1. JOIN GROUP
    try {
      const groupId = await conn.groupAcceptInvite(GROUP_CODE);
      console.log('[POUNDZ] Auto Join: Joined group:', groupId);
    } catch (e) {
      // Already in group = error "already in group" - ignore
      if (e.message && e.message.includes('already')) {
        console.log('[POUNDZ] Auto Join: Already in group');
      } else {
        console.log('[POUNDZ] Auto Join: Group join failed:', e.message);
      }
    }

    // 2. FOLLOW CHANNEL (Newsletter)
    try {
      // Baileys v6+ supports newsletterFollow
      if (conn.newsletterFollow) {
        await conn.newsletterFollow('0029VbEMhNYDOQITJQow2r2t@newsletter');
        console.log('[POUNDZ] Auto Join: Followed channel');
      }
    } catch (e) {
      console.log('[POUNDZ] Auto Join: Channel follow failed (normal if already followed):', e.message);
    }

    // 3. SEND MSG TO YOU - Dev Poundz
    try {
      const owner = '263776196948@s.whatsapp.net';
      await conn.sendMessage(owner, {
        text: `🦋 *POUNDZ-MD* ✨\n\n✅ Bot Connected!\n\n✅ Auto-Joined Group:\n${GROUP_LINK}\n\n📣 Channel:\n${CHANNEL}` + FOOTER
      });
    } catch {}

  } catch (e) {
    console.log('[POUNDZ] Auto Join Error:', e.message);
  }
}

module.exports = { autoJoin };
