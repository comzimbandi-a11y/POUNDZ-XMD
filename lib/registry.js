// lib/registry.js - FINAL STRONG - no duplicates, case-insensitive, alias safe - FIXED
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
  const alias = [...new Set(normalizeAlias(info.alias))].filter(a => a !== pattern);

  // ✅ FIXED - Only replace SAME pattern, don't delete whole command on alias collision
  for (let i = commands.length - 1; i >= 0; i--) {
    const c = commands[i];
    // 1. Same pattern = replace whole command (correct)
    if (c.pattern === pattern) {
      console.log(`[POUNDZ] registry: duplicate .${pattern} replaced old .${c.pattern} (from ${c._file || 'unknown'})`);
      commands.splice(i, 1);
      continue;
    }
    // 2. Alias collision = remove colliding alias from OLD command, keep old command
    const before = c.alias.length;
    c.alias = c.alias.filter(a => a !== pattern && !alias.includes(a));
    if (c.alias.length !== before) {
      console.log(`[POUNDZ] registry: alias collision - removed alias from .${c.pattern}, kept command`);
    }
    // 3. New alias collides with old pattern = remove it from new alias list
    const filtered = alias.filter(a => a !== c.pattern);
    if (filtered.length !== alias.length) {
      console.log(`[POUNDZ] registry: alias .${c.pattern} already used as pattern, skipped`);
      alias.length = 0;
      alias.push(...filtered);
    }
  }

  // ✅ FIXED - _file detection - find first stack line OUTSIDE registry.js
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

const onMessage = (fn) => { if (typeof fn === 'function') messageHooks.push(fn); };
const onGroupUpdate = (fn) => { if (typeof fn === 'function') groupHandlers.push(fn); };

// ✅ STRONG find - case-insensitive, alias safe
const find = (name) => {
  const n = String(name || '').toLowerCase().trim();
  if (!n) return null;
  return commands.find((c) => c.pattern === n || (Array.isArray(c.alias) && c.alias.includes(n))) || null;
};

const listByCategory = (cat) => commands.filter(c => (c.category || 'misc').toLowerCase() === String(cat).toLowerCase());
const has = (name) => !!find(name);

module.exports = { cmd, onMessage, onGroupUpdate, commands, messageHooks, groupHandlers, find, listByCategory, has };
console.log('[POUNDZ] lib/registry.js loaded - FINAL STRONG - no duplicates - FIXED alias collision');
