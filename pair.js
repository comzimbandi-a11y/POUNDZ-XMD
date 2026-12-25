const express = require('express');
const path = require('path');
const fs = require('fs');
const pino = require('pino');
const QRCode = require('qrcode');
const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, Browsers } = require('@whiskeysockets/baileys');

const app = express();
app.use(express.json());
app.use(express.static('public'));

let sessions = {}; // id -> { ready, sessionId }

async function newSocket(folder, id) {
  const { state, saveCreds } = await useMultiFileAuthState(folder);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({ version, auth: state, printQRInTerminal: false, logger: pino({ level: 'silent' }), browser: Browsers.macOS('Safari') });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (u) => {
    if (u.connection === 'open') {
      console.log('[POUNDZ] Linked ✅');
      try {
        // wait a bit for creds to save
        await new Promise(r => setTimeout(r, 1000));
        const creds = fs.readFileSync(`${folder}/creds.json`, 'utf-8');
        const sessionId = 'POUNDZ~' + Buffer.from(creds).toString('base64');
        sessions[id] = { ready: true, sessionId };
        console.log('[POUNDZ] Session ready for:', id);
      } catch (e) { console.log('Session save error:', e.message); }
    }
  });
  return sock;
}

// PAIRING CODE
app.post('/pair', async (req, res) => {
  try {
    let number = (req.body.number || '').replace(/[^0-9]/g, '');
    if (!number || number.length < 10) return res.json({ success: false, message: 'Enter valid number e.g 263771234567' });
    const sock = await newSocket(`./sessions/pair_${number}`, number);
    await new Promise(r => setTimeout(r, 2000));
    const code = await sock.requestPairingCode(number);
    res.json({ success: true, code });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

// QR CODE
app.get('/qr', async (req, res) => {
  try {
    const id = 'qr_' + Date.now();
    const folder = `./sessions/${id}`;
    const sock = await newSocket(folder, id);
    let qr = null;
    sock.ev.on('connection.update', (u) => { if (u.qr) qr = u.qr; });
    for (let i = 0; i < 15; i++) { if (qr) break; await new Promise(r => setTimeout(r, 1000)); }
    if (!qr) return res.json({ success: false, message: 'QR not ready, tap again' });
    const img = await QRCode.toDataURL(qr);
    res.json({ success: true, qr: img, id });
  } catch (e) { res.json({ success: false, message: e.message }); }
});

// SESSION CHECK - THIS WAS MISSING IN OLD FILE
app.get('/session/:id', (req, res) => {
  const s = sessions[req.params.id];
  if (s && s.ready) return res.json({ ready: true, sessionId: s.sessionId });
  res.json({ ready: false });
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(process.env.PORT || 3000, () => console.log('POUNDZ PAIR RUNNING'));
