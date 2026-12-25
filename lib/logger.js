// lib/logger.js - FINAL - Minimal console logger used by lib/sessionLoader.js
const stamp = () => {
  try { return new Date().toLocaleTimeString('en-GB', { hour12: false, timeZone: 'Africa/Harare' }); } catch { return new Date().toISOString().slice(11, 19); }
};
module.exports = {
  info: (...a) => console.log(`[${stamp()}]`, ...a),
  warn: (...a) => console.warn(`[${stamp()}]`, ...a),
  error: (...a) => console.error(`[${stamp()}]`, ...a),
  debug: (...a) => { if (process.env.DEBUG) console.log(`[${stamp()}] [DEBUG]`, ...a); },
  success: (...a) => console.log(`[${stamp()}] ✅`, ...a),
};
