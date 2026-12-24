// Tiny plugin registry - STRONG - no duplicates, case-insensitive, alias safe
// Plugins call cmd(), onMessage() or onGroupUpdate().
const commands = [];
const messageHooks = [];
const groupHandlers = [];

function normalizeAlias(alias) {
  if (!alias) return [];
  if (typeof alias === 'string') return [alias.toLowerCase()];
  if (Array.isArray(alias)) return alias.map(a => String(a).toLowerCase());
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
  const alias = normalizeAlias(info.alias);
  // ✅ Remove any existing command with same pattern OR same alias - prevents .antilink duplicate bug
  for (let i = commands.length - 1; i >= 0; i--) {
    const c = commands[i];
    if (c.pattern === pattern || alias.some(a => c.pattern === a || c.alias.includes(a))) {
      console.log(`[POUNDZ] registry: duplicate .${pattern} replaced old .${c.pattern} (from ${c._file || 'unknown'})`);
      commands.splice(i, 1);
    }
  }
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
    _file: new Error().stack?.split('\n')[2]?.match(/\((.*):\d+:\d+\)/)?.[1]?.split('/').pop() || 'unknown',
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
console.log('[POUNDZ] lib/registry.js loaded - STRONG - no duplicates');
