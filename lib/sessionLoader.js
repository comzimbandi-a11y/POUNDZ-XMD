// lib/sessionLoader.js - POUNDZ-MD - FINAL FIXED - loads SESSION_ID (base64 zip / base64 creds / raw JSON)
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

function cleanId(id) {
  if (!id) return '';
  id = String(id).trim();
  // Handle formats: POUNDZMD~<base64> , session::<base64> , prefix~xxxx
  if (id.includes('~')) id = id.split('~').pop().trim();
  if (id.includes('::')) id = id.split('::').pop().trim();
  return id;
}

function tryWriteCredsJson(text, dest) {
  try {
    const obj = JSON.parse(text);
    if (obj && (obj.me || obj.creds || obj.noiseKey || obj.signedIdentityKey || obj.clientId)) {
      fs.mkdirSync(dest, { recursive: true });
      fs.writeFileSync(path.join(dest, 'creds.json'), JSON.stringify(obj));
      return true;
    }
  } catch {}
  return false;
}

async function tryUnzip(buf, dest) {
  // Try adm-zip if installed (no extra install needed if you have it)
  try {
    const AdmZip = require('adm-zip');
    const zip = new AdmZip(buf);
    zip.extractAllTo(dest, true);
    return fs.existsSync(path.join(dest, 'creds.json'));
  } catch {}
  // Fallback: system unzip command (works on Render)
  try {
    const tmp = path.join(require('os').tmpdir(), `poundz-sess-${Date.now()}.zip`);
    fs.writeFileSync(tmp, buf);
    await new Promise((res, rej) => execFile('unzip', ['-o', '-q', tmp, '-d', dest], (e) => e ? rej(e) : res()));
    try { fs.unlinkSync(tmp); } catch {}
    return fs.existsSync(path.join(dest, 'creds.json'));
  } catch (e) {
    console.log('[POUNDZMD] unzip failed:', e.message);
    return false;
  }
}

async function loadSession(sessionId, dest) {
  try {
    sessionId = cleanId(sessionId);
    if (!sessionId) return false;

    // Don't overwrite a working session - if creds already exist, keep it
    if (fs.existsSync(path.join(dest, 'creds.json'))) {
      console.log('[POUNDZMD] Session already exists, keeping it');
      return true;
    }

    fs.mkdirSync(dest, { recursive: true });

    // 1. Raw JSON creds: {"me":...} or {"creds":...}
    if (sessionId.startsWith('{')) {
      if (tryWriteCredsJson(sessionId, dest)) {
        console.log('[POUNDZMD] SESSION_ID loaded - raw JSON creds');
        return true;
      }
    }

    // 2. Base64 -> try JSON creds first
    let buf = null;
    try { buf = Buffer.from(sessionId, 'base64'); } catch {}
    if (buf && buf.length > 10) {
      const txt = buf.toString('utf8');
      if (tryWriteCredsJson(txt, dest)) {
        console.log('[POUNDZMD] SESSION_ID loaded - base64 JSON creds');
        return true;
      }
      // 3. Base64 -> zip (PK = zip magic) - full session with keys/
      if (buf[0] === 0x50 && buf[1] === 0x4b) {
        if (await tryUnzip(buf, dest)) {
          console.log('[POUNDZMD] SESSION_ID loaded - base64 ZIP session');
          return true;
        }
      }
      // 4. Base64 of plain text that contains creds string
      if (txt.includes('creds') || txt.includes('"me"')) {
        fs.writeFileSync(path.join(dest, 'creds.json'), txt);
        console.log('[POUNDZMD] SESSION_ID loaded - base64 text creds');
        return true;
      }
    }

    console.log('[POUNDZMD] SESSION_ID format unknown - delete SESSION_ID in Render and use PAIR_NUMBER instead');
    return false;
  } catch (e) {
    console.log('[POUNDZMD] loadSession failed:', e.message);
    return false;
  }
}

module.exports = { loadSession };
console.log('[POUNDZ] lib/sessionLoader.js loaded - FINAL FIXED');
