// lib/settings.js - POUNDZ-MD - FINAL FIXED - atomic save + backup + group helpers
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '../data/settings.json');
const backupFile = path.join(__dirname, '../data/settings.json.bak');

let data = {};
function load() {
  try {
    if (fs.existsSync(file)) {
      const raw = fs.readFileSync(file, 'utf8').trim();
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          data = parsed;
          return;
        }
      }
    }
    // Main file corrupted / empty - try backup
    if (fs.existsSync(backupFile)) {
      data = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
      console.log('[POUNDZMD] settings.json corrupted - restored from backup');
      return;
    }
    data = {};
  } catch (e) {
    console.log('[POUNDZMD] settings load failed, starting fresh:', e.message);
    // Try backup one last time
    try { data = JSON.parse(fs.readFileSync(backupFile, 'utf8')); } catch { data = {}; }
  }
}
load();

function save() {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    // Backup old good file BEFORE overwriting
    if (fs.existsSync(file)) {
      try { fs.copyFileSync(file, backupFile); } catch {}
    }
    // Atomic write: write tmp then rename - never leaves half-written file
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, file);
  } catch (e) {
    console.log('[POUNDZMD] settings save failed:', e.message);
  }
}

function get(k, def) { return data[k] !== undefined ? data[k] : def; }
function set(k, v) { data[k] = v; save(); return v; }
function del(k) { delete data[k]; save(); return true; }
function has(k) { return data[k] !== undefined; }
function toggle(k) { const v = !get(k, false); set(k, v); return v; }

// Group helpers - so plugins don't do `settings.get('antilink_' + jid)` manually
function getGroup(jid, key, def) { return get(`${key}_${jid}`, def); }
function setGroup(jid, key, v) { return set(`${key}_${jid}`, v); }
function delGroup(jid, key) { return del(`${key}_${jid}`); }

module.exports = { get, set, del, has, toggle, getGroup, setGroup, delGroup, all: () => data, reload: load, save };
console.log('[POUNDZ] lib/settings.js loaded - FINAL FIXED');
