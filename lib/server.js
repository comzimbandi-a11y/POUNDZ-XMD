// lib/server.js - POUNDZ-MD - FINAL FIXED - keep Render alive - never crash bot
function startServer(name) {
  const http = require('http');
  const port = Number(process.env.PORT) || 3000;
  const label = name || 'POUNDZ-MD';

  const server = http.createServer((req, res) => {
    try {
      if (req.url === '/health' || req.url === '/ping') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ status: 'ok', bot: label, uptime: Math.floor(process.uptime()), time: new Date().toISOString() }));
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`<h1>${label} is Online 🦋</h1><p>POUNDZMD TECH SUPPORT</p><p>Uptime: ${Math.floor(process.uptime())}s</p>`);
    } catch (e) {
      try { res.writeHead(200); res.end('OK'); } catch {}
    }
  });

  // Don't crash bot if port is busy - Render sometimes holds it
  server.on('error', (e) => {
    console.log(`[POUNDZMD] Server error (bot keeps running): ${e.message}`);
  });

  server.listen(port, '0.0.0.0', () => console.log(`[POUNDZMD] Server on ${port}`));
  return server;
}

module.exports = { startServer };
console.log('[POUNDZ] lib/server.js loaded - FINAL FIXED');
