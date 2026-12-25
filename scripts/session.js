// Usage: npm run session (after you've paired once)
const fs = require('fs');
const path = require('path');

const sessionsDir = path.join(__dirname, '..', 'sessions');
if (!fs.existsSync(sessionsDir)) {
  console.error('No sessions/ folder found. Run `npm start` and pair first.');
  process.exit(1);
}

// ✅ FIXED: encode ALL files in sessions/ (creds.json + keys/), not just creds.json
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
  console.error('No sessions/creds.json found. Pair first.');
  process.exit(1);
}
const sessionId = 'POUNDZ~' + Buffer.from(JSON.stringify(files)).toString('base64');
console.log('\nYour SESSION_ID (keep it secret, it is a full login):\n');
console.log(sessionId);
console.log('\nPaste it into SESSION_ID env var on your host.\n');
