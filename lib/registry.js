// lib/registry.js - FINAL STRONG - no duplicates, case-insensitive, alias safe
// Plugins call cmd(), onMessage() or onGroupUpdate().
const commands = [];
const messageHooks = [];
const groupHandlers = [];

function normalizeAlias(alias) {
  if (!alias) return [];
  if (typeof alias === 'string') return [alias.toLowerCase().trim()].filter(Boolean);
  if (Array.isArray(alias)) return alias.map(a => String(a).toLowerCase().trim()).filter(Boolean);
  return [];
}

/**
 * cmd({ pattern, alias, desc, category, owner, group, admin, botAdmin }, async (ctx) => {})
 * STRONG: duplicate pattern/alias is REPLACED, not pushed twice
 */
function cmd(info, run) {
  if (!info || !info.pattern || typeof run !== 'function') {
    console.log('[POUNDZ] registry: invalid cmd skipped', info?.pattern);
    return;
  }
  const pattern = String(info.pattern).toLowerCase().trim();
  const alias = [...new Set(normalizeAlias(info.alias))].filter(a => a !== pattern);
  // ✅ FIX - Also remove if new alias collides with old pattern AND if old alias collides with new pattern
  // This fixes .antilink / .antidel / .apistatus duplicate bug from screenshot
  for (let i = commands.length - 1; i >= 0; i--) {
    const c = commands[i];
    const collision =
      c.pattern === pattern ||
      alias.includes(c.pattern) ||
      c.alias.some(a => a === pattern || alias.includes(a));
    if (collision) {
      console.log(`[POUNDZ] registry: duplicate .${pattern} replaced old .${c.pattern} (from ${c._file || 'unknown'})`);
      commands.splice(i, 1);
    }
  }
  // ✅ FIX - _file detection - Old regex failed on Windows / Panel paths, now safe
  let _file = 'unknown';
  try {
    const stack = new Error().stack?.split('\n') || [];
    const line = stack.find(l => l.includes('plugins/') || l.includes('plugins\\')) || stack[2] || '';
    _file = line.split('/').pop()?.split('\\').pop()?.split(':')[0] || 'unknown';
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

// ✅ NEW - for .menu, .settings, debugging
const listByCategory = (cat) => commands.filter(c => (c.category || 'misc').toLowerCase() === String(cat).toLowerCase());
const has = (name) => !!find(name);

module.exports = { cmd, onMessage, onGroupUpdate, commands, messageHooks, groupHandlers, find, listByCategory, has };
console.log('[POUNDZ] lib/registry.js loaded - FINAL STRONG - no duplicates');
