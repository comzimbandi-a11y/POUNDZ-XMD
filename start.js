// start.js - POUNDZ-MD - FULLY FIXED - LAUNCHER + AUTO-UPDATE + AUTO-RESTART
console.log('🦋 POUNDZ-MD starting...');

// Never crash on uncaught errors - log and keep running
process.on('uncaughtException', (e) => console.log('[START] Uncaught:', e?.message || e));
process.on('unhandledRejection', (e) => console.log('[START] Unhandled:', e?.message || e));

let config = {};
try {
  config = require('./config.js');
} catch (e) {
  console.log('[START] No config.js, using defaults:', e.message);
  config = { AUTO_UPDATE: 'off', UPDATE_REPO: '' };
}

let tries = 0;
const MAX_TRIES = 10;

async function tryUpdate() {
  // Skip instantly if off or no repo - most common case
  if (config.AUTO_UPDATE !== 'on' || !config.UPDATE_REPO) {
    console.log('[START] Auto-update OFF - starting bot directly');
    return false;
  }
  let updater = null;
  try {
    updater = require('./lib/updater.js');
  } catch (e) {
    console.log('[START] No updater.js, skipping update:', e.message);
    return false;
  }
  try {
    if (typeof updater.checkUpdate !== 'function') return false;
    const info = await updater.checkUpdate();
    if (!info || !info.hasUpdate || !info.latest?.sha) {
      console.log('[START] No update - starting bot');
      return false;
    }
    console.log(`⬇️ Auto-update: installing ${info.latest.sha.slice(0, 7)} ...`);
    if (typeof updater.applyUpdate === 'function') {
      await updater.applyUpdate(info.latest);
    }
    console.log('✅ Auto-update done - restarting with new code');
    return true; // caller will exit so Render restarts with new code
  } catch (e) {
    console.error('[START] Auto-update skipped:', e.message);
    return false;
  }
}

async function boot() {
  tries++;
  if (tries > MAX_TRIES) {
    console.log('[START] ❌ Too many restarts, waiting 30s...');
    tries = 0;
    setTimeout(boot, 30000);
    return;
  }

  console.log(`🚀 Booting... try ${tries}`);

  try {
    const shouldRestart = await tryUpdate();
    if (shouldRestart) {
      // Exit so Render restarts with FRESH code from disk
      // Don't require('./index.js') here - that would run OLD code in memory
      setTimeout(() => process.exit(0), 500);
      return;
    }
  } catch (e) {
    console.log('[START] Update check failed, starting anyway:', e.message);
  }

  try {
    // Clear plugin/lib cache so restart loads fresh code
    for (const k of Object.keys(require.cache)) {
      if (k.includes('/plugins/') || k.includes('/lib/') || k.endsWith('/index.js')) {
        delete require.cache[k];
      }
    }
    require('./index.js');
    console.log('[START] ✅ index.js loaded');
  } catch (e) {
    console.log('❌ Start failed:', e.message);
    console.log(e.stack?.split('\n').slice(0, 5).join('\n') || '');
    console.log('🔄 Retrying in 5s...');
    setTimeout(boot, 5000);
  }
}

// Graceful shutdown on Render restart
process.on('SIGTERM', () => { console.log('[START] SIGTERM - shutting down'); process.exit(0); });
process.on('SIGINT', () => { console.log('[START] SIGINT - shutting down'); process.exit(0); });

boot();
