// lib/settings.js - FINAL - Persistent - data/settings.json - FIXED v3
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
let saveTimer = null;
function save() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const tmp = file + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
      fs.renameSync(tmp, file);
    } catch (e) { console.error('Could not save settings:', e.message); }
  }, 200);
}
function saveNow() {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, file);
  } catch (e) { console.error('Could not save settings:', e.message); }
}
function isOnVal(v) { return v === true || v === 'on' || v === 'true' || v === 1 || v === '1'; }
module.exports = {
  get: (k, fallback) => data[k] !== undefined ? data[k] : fallback,
  getBool: (k, fallback = false) => data[k] === undefined ? fallback : isOnVal(data[k]),
  isOn: (k) => isOnVal(data[k]),
  all: () => ({ ...data }),
  set(k, v) { data[k] = v; save(); },
  setMany(obj) { Object.assign(data, obj); save(); },
  setNow(k, v) { data[k] = v; saveNow(); },
  setManyNow(obj) { Object.assign(data, obj); saveNow(); },
  toggle(k) { const nv = isOnVal(data[k]) ? 'off' : 'on'; data[k] = nv; saveNow(); return nv; },
  del(k) { delete data[k]; save(); },
  delNow(k) { delete data[k]; saveNow(); },
  reset() { data = { ...(config.DEFAULTS || {}) }; saveNow(); },
  has: (k) => Object.prototype.hasOwnProperty.call(data, k),
  _file: file,
  _data: () => data,
};
