// start.js - POUNDZ-MD - FINAL FIXED - CHILD PROCESS + AUTO-UPDATE + AUTO-RESTART
console.log('🦋 POUNDZ-MD starting...');

const { spawn } = require('child_process');
const path = require('path');

process.on('uncaughtException', (e) => console.log('[START] Uncaught:', e?.message || e));
process.on('unhandledRejection', (e) => console.log('[START] Unhandled:', e?.message || e));

let config = {};
try { config = require('./config.js'); } catch (e) { console.log('[START] No config.js, using defaults:', e.message); config = {}; }
// ✅ FIX: Render Env wins over config.js - Env AUTO_UPDATE=on works even if config says off
const AUTO_UPDATE = (process.env.AUTO_UPDATE || config.AUTO_UPDATE || 'off').toString().toLowerCase();
const UPDATE_REPO = process.env.UPDATE_REPO || config.UPDATE_REPO || '';

let tries = 0;
let child = null;
let shuttingDown = false;

async function tryUpdate() {
  if (AUTO_UPDATE !== 'on' && AUTO_UPDATE !== 'true') {
    console.log('[START] Auto-update OFF - starting bot directly');
    return false;
  }
  if (!UPDATE_REPO) { console.log('[START] No UPDATE_REPO - skipping update'); return false; }
  let updater = null;
  try { updater = require('./lib/updater.js'); } catch (e) { console.log('[START] No updater.js, skipping update:', e.message); return false; }
  try {
    if (typeof updater.checkUpdate !== 'function') return false;
    const info = await updater.checkUpdate();
    if (!info || !info.hasUpdate || !info.latest?.sha) { console.log('[START] No update - starting bot'); return false; }
    console.log(`⬇️ Auto-update: installing ${info.latest.sha.slice(0, 7)} ...`);
    if (typeof updater.applyUpdate === 'function') await updater.applyUpdate(info.latest);
    console.log('✅ Auto-update done - restarting with new code');
    return true;
  } catch (e) { console.error('[START] Auto-update skipped:', e.message); return false; }
}

async function boot() {
  if (shuttingDown) return;
  tries++;
  if (tries > 10) {
    console.log('[START] ❌ Too many restarts, waiting 30s...');
    tries = 0;
    setTimeout(boot, 30000);
    return;
  }
  console.log(`🚀 Booting... try ${tries}`);

  try {
    const shouldRestart = await tryUpdate();
    if (shouldRestart) { setTimeout(() => process.exit(0), 500); return; }
  } catch (e) { console.log('[START] Update check failed, starting anyway:', e.message); }

  // ✅ FIX: spawn index.js as child - if bot crashes, we KNOW and restart it
  child = spawn(process.execPath, [path.join(__dirname, 'index.js')], {
    stdio: 'inherit', // child logs show in Render logs - you SEE Pair Code
    env: { ...process.env, FORCE_COLOR: '1' }
  });

  console.log('[START] ✅ index.js started as child PID', child.pid);

  child.on('exit', (code, signal) => {
    if (shuttingDown) return;
    console.log(`[START] Bot exited code=${code} signal=${signal} - restarting in 5s...`);
    child = null;
    setTimeout(boot, 5000);
  });

  child.on('error', (e) => {
    console.log('[START] Child error:', e.message);
    child = null;
    setTimeout(boot, 5000);
  });
}

function shutdown(signal) {
  shuttingDown = true;
  console.log(`[START] ${signal} - shutting down`);
  try { if (child) child.kill('SIGTERM'); } catch {}
  setTimeout(() => process.exit(0), 1000);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

boot();
