// scripts/session.js - POUNDZ-MD - FIXED - SESSION_ID GENERATOR - MULTI SESSION - NO 2 - CONSOLE LOG
// Usage: npm run session - for main bot
// Usage: npm run session 263776196948 - for second bot number
const fs = require('fs');
const path = require('path');

const targetNum = (process.argv[2] || '').replace(/[^0-9]/g, '');
const candidates = [
  path.join(__dirname, '..', 'sessions' + (targetNum ? '-' + targetNum : '')),
  path.join(__dirname, 'sessions' + (targetNum ? '-' + targetNum : '')),
  path.join(__dirname, '..', 'sessions'),
  path.join(__dirname, 'sessions'),
];
let sessionsDir = null;
for (const c of candidates) { if (fs.existsSync(c) && fs.existsSync(path.join(c, 'creds.json'))) { sessionsDir = c; break; } }
if (!sessionsDir) {
  // fallback to first existing sessions folder for clear error
  for (const c of candidates) { if (fs.existsSync(c)) { sessionsDir = c; break; } }
}
if (!sessionsDir || !fs.existsSync(sessionsDir)) {
  console.error('\n❌ No sessions/ folder found - POUNDZ-MD has not paired yet, please run `npm start` first and pair with pairing code, then run `npm run session` again to generate SESSION_ID\n');
  process.exit(1);
}

function readDir(dir, base) {
  const out = {};
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    const rel = path.relative(base, full).replace(/\\/g, '/');
    if (fs.statSync(full).isDirectory()) Object.assign(out, readDir(full, base));
    else out[rel] = fs.readFileSync(full).toString('base64');
  }
  return out;
}

const files = readDir(sessionsDir, sessionsDir);
if (!files['creds.json']) {
  console.error('\n❌ No sessions/creds.json found in ' + sessionsDir + ' - POUNDZ-MD has not paired yet, please run `npm start` and pair first with pairing code, then run `npm run session` again\n');
  process.exit(1);
}

// Safety: do not include huge temp files
for (const k of Object.keys(files)) { if (k.includes('temp') || k.includes('.tmp')) delete files[k]; }

const sessionId = 'POUNDZ~' + Buffer.from(JSON.stringify(files)).toString('base64');
console.log('\n[POUNDZ-MD] ✅ session.js loaded - Sessions folder: ' + sessionsDir + ' - Files encoded: ' + Object.keys(files).length + ' - Multi session supported\n');
console.log('Your SESSION_ID (keep it secret, it is a full login - Anyone with it can login as your bot, never share it publicly):\n');
console.log(sessionId);
console.log('\nPaste it into SESSION_ID env var on your host - In Render / Panel, go to Environment, add SESSION_ID = paste above, then restart bot, POUNDZ-MD will login without pairing again\n');
console.log('For second bot, run: npm run session 263776196948 - Replace number with second bot number, POUNDZ-MD will generate SESSION_ID for that session folder\n');
