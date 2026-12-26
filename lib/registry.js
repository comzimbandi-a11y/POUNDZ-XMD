// lib/registry.js - FINAL STRONG - no duplicates, case-insensitive, alias safe - FIXED v2
const commands = [];
const messageHooks = [];
const groupHandlers = [];

function normalizeAlias(alias) {
  if (!alias) return [];
  if (typeof alias === 'string') return [alias.toLowerCase().trim()].filter(Boolean);
  if (Array.isArray(alias)) return alias.map(a => String(a).toLowerCase().trim()).filter(Boolean);
  return [];
}

function cmd(info, run) {
  if (!info || !info.pattern || typeof run !== 'function') {
    console.log('[POUNDZ] registry: invalid cmd skipped', info?.pattern);
    return;
  }
  const pattern = String(info.pattern).toLowerCase().trim();
  let alias = [...new Set(normalizeAlias(info.alias))].filter(a => a !== pattern);

  // ✅ FIX - Pass 1: Remove SAME pattern (replace whole command)
  for (let i = commands.length - 1; i >= 0; i--) {
    if (commands[i].pattern === pattern) {
      console.log(`[POUNDZ] registry: duplicate .${pattern} replaced old (from ${commands[i]._file || 'unknown'})`);
      commands.splice(i, 1);
    }
  }
  // ✅ FIX - Pass 2: Alias collisions - computed ONCE, not while mutating in loop
  const usedPatterns = new Set(commands.map(c => c.pattern));
  // New alias collides with old pattern = drop that alias
  alias = alias.filter(a => {
    if (usedPatterns.has(a)) { console.log(`[POUNDZ] registry: alias .${a} already used as pattern, skipped for .${pattern}`); return false; }
    return true;
  });
  // Old alias collides with new pattern/alias = remove from old command, keep old command
  for (const c of commands) {
    const before = c.alias.length;
    c.alias = c.alias.filter(a => a !== pattern && !alias.includes(a));
    if (c.alias.length !== before) console.log(`[POUNDZ] registry: alias collision - removed alias from .${c.pattern}, kept command`);
  }

  let _file = 'unknown';
  try {
    const stack = new Error().stack?.split('\n') || [];
    const line = stack.find(l => l.includes('plugins/') || l.includes('plugins\\')) || '';
    if (line) _file = line.split('/').pop()?.split('\\').pop()?.split(':')[0] || 'unknown';
  } catch {}
  commands.push({
    alias: [],
    category: 'misc',
    desc: '',
    owner: false,
    group: false,
    admin: false,
    botAdmin: false,
    ...info,
    pattern,
    alias,
    run,
    _file,
  });
}

const onMessage = (fn) => { if (typeof fn === 'function' && !messageHooks.includes(fn)) messageHooks.push(fn); };
const onGroupUpdate = (fn) => { if (typeof fn === 'function' && !groupHandlers.includes(fn)) groupHandlers.push(fn); };
const find = (name) => {
  const n = String(name || '').toLowerCase().trim();
  if (!n) return null;
  return commands.find((c) => c.pattern === n || (Array.isArray(c.alias) && c.alias.includes(n))) || null;
};
const listByCategory = (cat) => commands.filter(c => (c.category || 'misc').toLowerCase() === String(cat).toLowerCase());
const has = (name) => !!find(name);
module.exports = { cmd, onMessage, onGroupUpdate, commands, messageHooks, groupHandlers, find, listByCategory, has };
console.log('[POUNDZ] lib/registry.js loaded - FINAL STRONG - no duplicates - FIXED alias collision v2');
