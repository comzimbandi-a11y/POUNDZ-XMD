// lib/server.js - POUNDZ-MD - FIXED - KEEP RENDER ALIVE - NEVER CRASH BOT
function startServer(name) {
  const http = require('http');
  const port = Number(process.env.PORT) || 3000;
  const label = name || 'POUNDZ-MD';
  const startTime = Date.now();

  const server = http.createServer((req, res) => {
    try {
      const url = (req.url || '/').split('?')[0];
      if (url === '/health' || url === '/ping' || url === '/') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ status: 'ok', bot: label, uptime: Math.floor(process.uptime()), time: new Date().toISOString() }));
      }
      if (url === '/status') {
        let cmdCount = 0;
        try { cmdCount = require('./registry').commands.length; } catch {}
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          status: 'online',
          bot: label,
          uptime: Math.floor(process.uptime()),
          uptime_human: `${Math.floor(process.uptime()/3600)}h ${Math.floor((process.uptime()%3600)/60)}m ${Math.floor(process.uptime()%60)}s`,
          commands: cmdCount,
          memory_mb: (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1),
          host: process.env.RENDER ? 'Render' : process.env.KATABUMP ? 'Katabump' : 'VPS',
          started: new Date(startTime).toISOString(),
          time: new Date().toISOString()
        }));
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`<html><head><title>${label}</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="font-family:sans-serif;text-align:center;padding:40px"><h1>🦋 ${label} is Online ✅</h1><p>POUNDZ-MD TECH SUPPORT</p><p>Uptime: ${Math.floor(process.uptime())}s</p><p><a href="/status">View Status</a> | <a href="https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t">Channel</a></p></body></html>`);
    } catch (e) {
      try { res.writeHead(200); res.end('OK'); } catch {}
    }
  });

  server.on('error', (e) => {
    console.log(`[POUNDZ-MD] Server error (bot keeps running): ${e.message}`);
    if (e.code === 'EADDRINUSE') {
      setTimeout(() => { try { server.listen(port + 1, '0.0.0.0', () => console.log(`[POUNDZ-MD] Server on ${port + 1} (fallback)`)); } catch {} }, 5000);
    }
  });

  server.listen(port, '0.0.0.0', () => console.log(`[POUNDZ-MD] Server on ${port} - /health ready`));
  return server;
}

module.exports = { startServer };
console.log('[POUNDZ] lib/server.js loaded - FIXED - KEEP ALIVE');
