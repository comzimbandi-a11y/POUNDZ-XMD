// lib/sessionLoader.js - POUNDZ-MD - Load SESSION_ID into sessions/
const fs = require('fs');
const path = require('path');
const logger = require('./logger');

async function loadSession(sessionId, sessionDir) {
  try {
    if (!sessionId) return false;
    let id = String(sessionId).trim();
    // Remove prefix if user pasted POUNDZ_xxx or SESSION_ID=xxx
    if (id.includes('POUNDZ_')) id = id.split('POUNDZ_').pop();
    if (id.includes('SESSION_ID=')) id = id.split('SESSION_ID=').pop();
    id = id.trim();

    fs.mkdirSync(sessionDir, { recursive: true });

    // If sessions/ already has creds, don't overwrite
    if (fs.existsSync(path.join(sessionDir, 'creds.json'))) {
      logger.info('Session already exists, skipping SESSION_ID load');
      return true;
    }

    let decoded = null;
    // 1. Try base64 -> JSON (most common: base64 of creds.json)
    try {
      const buf = Buffer.from(id, 'base64');
      const txt = buf.toString('utf8');
      if (txt.trim().startsWith('{')) decoded = JSON.parse(txt);
    } catch {}

    // 2. Try plain JSON
    if (!decoded && id.trim().startsWith('{')) {
      try { decoded = JSON.parse(id); } catch {}
    }

    // 3. Try base64 -> base64 -> JSON (double-encoded, some panels do this)
    if (!decoded) {
      try {
        const once = Buffer.from(id, 'base64').toString('utf8');
        const twice = Buffer.from(once, 'base64').toString('utf8');
        if (twice.trim().startsWith('{')) decoded = JSON.parse(twice);
      } catch {}
    }

    if (!decoded || typeof decoded !== 'object') {
      logger.warn('SESSION_ID could not be decoded - will use pairing code instead');
      return false;
    }

    // decoded can be { creds: {...} } or just creds directly
    const creds = decoded.creds || decoded;

    if (!creds?.noiseKey && !creds?.signedIdentityKey) {
      logger.warn('SESSION_ID decoded but no creds inside - will use pairing code instead');
      return false;
    }

    fs.writeFileSync(path.join(sessionDir, 'creds.json'), JSON.stringify(creds, null, 2));
    logger.success('SESSION_ID loaded into sessions/ ✅');
    return true;
  } catch (e) {
    logger.error('loadSession failed:', e.message);
    return false;
  }
}

module.exports = { loadSession };
