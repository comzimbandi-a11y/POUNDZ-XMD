// lib/server.js - FINAL - Tiny health-check server (no dependencies)
// Hosts like Render require a web service to listen on $PORT
// Also gives uptime pingers something to hit
const http = require('http');
let _started = false;

function startServer(name = 'POUNDZ MD') {
  if (_started) return; // ✅ FIX - Prevents EADDRINUSE on restart / double start
  _started = true;
  const port = process.env.PORT || 3000;
  const startedAt = Date.now();
  const server = http.createServer((req, res) => {
    try {
      if (req.url === '/health' || req.url === '/ping' || req.url === '/' || req.url === '/status') {
        const up = Math.floor((Date.now() - startedAt) / 1000);
        const h = Math.floor(up / 3600), m = Math.floor((up % 3600) / 60), s = up % 60;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'online', bot: name, uptime: `${h}h ${m}m ${s}s`, time: new Date().toISOString() }));
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
      }
    } catch { try { res.end('OK'); } catch {} }
  });
  // ✅ FIX - If port in use, don't crash bot - Bot stays online
  server.on('error', (e) => { if (e.code === 'EADDRINUSE') console.log(`[POUNDZ] Health server port ${port} in use - Bot still online ✅`); else console.log('[POUNDZ] Health server error:', e.message); });
  // ✅ FIX - Bind 0.0.0.0 so Render / Panel can reach it from outside
  server.listen(port, '0.0.0.0', () => console.log(`🌐 Health server on port ${port} - ${name} is running ✅`));
}

module.exports = { startServer };
