// lib/settings.js - FINAL - Persistent settings - data/settings.json
const fs = require('fs');
const path = require('path');
const config = require('../config');

const file = path.join(__dirname, '..', 'data', 'settings.json');
let data = { ...config.DEFAULTS };

try {
  if (fs.existsSync(file)) {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (parsed && typeof parsed === 'object') data = { ...data, ...parsed };
  }
} catch (e) {
  console.error('Could not read settings.json, using defaults:', e.message);
  // ✅ FIX - Backup corrupt file, don't lose it
  try { if (fs.existsSync(file)) fs.copyFileSync(file, file + '.corrupt-' + Date.now()); } catch {}
}

function save() {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    // ✅ FIX - Atomic write - No corrupt file if bot crashes mid-save
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, file);
  } catch (e) {
    console.error('Could not save settings:', e.message);
  }
}

module.exports = {
  get: (k) => data[k],
  all: () => ({ ...data }),
  set(k, v) { data[k] = v; save(); },
  // ✅ NEW - Used by .settings / debugging
  del(k) { delete data[k]; save(); },
  reset() { data = { ...config.DEFAULTS }; save(); },
  has: (k) => Object.prototype.hasOwnProperty.call(data, k),
};
