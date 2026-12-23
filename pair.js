// POUNDZ-MD Pairing Website - generates POUNDZ~ session
const express = require('express');
const path = require('path');
const fs = require('fs');
const P = require('pino');
const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, Browsers, makeCacheableSignalKeyStore } = require('@whiskeysockets/baileys');

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Encode creds.json -> POUNDZ~xxxx (what bot reads)
function encodeSessionId(credsPath) {
  const data = fs.readFileSync(credsPath);
  return 'POUNDZ~' + Buffer.from(data).toString('base64');
}

// Pairing - POST /pair { number: "263776196948" }
app.post('/pair', async (req, res) => {
  let number = String(req.body.number || '').replace(/\D/g, '');
  if (!number || number.length < 10) return res.json({ success: false, message: 'Baka! Put full number, e.g. 263776196948' });
  const sessionDir = path.join(__dirname, 'pair-temp-' + number);
  if (fs.existsSync(sessionDir)) fs.rmSync(sessionDir, { recursive: true, force: true });
  fs.mkdirSync(sessionDir, { recursive: true });

  try {
    const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
    const { version } = await fetchLatestBaileysVersion();
    const conn = makeWASocket({
      version,
      logger: P({ level: 'silent' }),
      browser: Browsers.ubuntu('Chrome'),
      auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, P({ level: 'silent' })) },
      markOnlineOnConnect: false,
    });
    conn.ev.on('creds.update', saveCreds);

    await new Promise(r => setTimeout(r, 2000));
    if (state.creds.registered) {
      return res.json({ success: false, message: 'Already paired, senpai. Delete temp and try again.' });
    }
    const code = await conn.requestPairingCode(number);
    console.log(`[PAIR] ${number} code: ${code}`);

    let sessionId = null;
    const done = new Promise((resolve) => {
      conn.ev.on('connection.update', async ({ connection }) => {
        if (connection === 'open') {
          await new Promise(r => setTimeout(r, 2000));
          try {
            const credsPath = path.join(sessionDir, 'creds.json');
            if (fs.existsSync(credsPath)) sessionId = encodeSessionId(credsPath);
          } catch {}
          resolve(true);
        }
        if (connection === 'close') resolve(false);
      });
    });

    res.json({ success: true, code, number,
