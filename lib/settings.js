// lib/settings.js - FINAL - Persistent settings - data/settings.json - FIXED v2
const fs = require('fs');
const path = require('path');
const config = require('../config');

const file = path.join(__dirname, '..', 'data', 'settings.json');
let data = { ...(config.DEFAULTS || {}) };

try {
  if (fs.existsSync(file)) {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (parsed && typeof parsed === 'object') data = { ...data, ...parsed };
  }
} catch (e) {
  console.error('Could not read settings.json, using defaults:', e.message);
  try { if (fs.existsSync(file)) fs.copyFileSync(file, file + '.corrupt-' + Date.now()); } catch {}
}

// ✅ FIX - Debounced save: 50 sets in 1s = 1 file write, not 50
let saveTimer = null;
let savePending = false;
function save() {
  if (saveTimer) return; // Already scheduled
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const tmp = file + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
      fs.renameSync(tmp, file);
      savePending = false;
    } catch (e) { console.error('Could not save settings:', e.message); }
  }, 200);
}
// ✅ FIX - Force immediate save for critical settings (.setowner, .mode, .update)
function saveNow() {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, file);
  } catch (e) { console.error('Could not save settings:', e.message); }
}

module.exports = {
  // ✅ FIX - get(k, fallback) - no more || '.' everywhere
  get: (k, fallback) => data[k] !== undefined ? data[k] : fallback,
  all: () => ({ ...data }),
  set(k, v) { data[k] = v; save(); },
  // ✅ NEW - setMany for loops: setMany({a:1,b:2}) = 1 save
  setMany(obj) { Object.assign(data, obj); save(); },
  // ✅ NEW - Immediate save for critical
  setNow(k, v) { data[k] = v; saveNow(); },
  del(k) { delete data[k]; save(); },
  reset() { data = { ...(config.DEFAULTS || {}) }; saveNow(); },
  has: (k) => Object.prototype.hasOwnProperty.call(data, k),
  _file: file,
};
