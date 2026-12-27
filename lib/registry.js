// lib/registry.js - FINAL - Supports command + cmd - CATEGORY + ALIASES FIXED
const commands = [];
const messageHooks = [];
const groupHandlers = [];
function normalizeAlias(alias) {
  if (!alias) return [];
  if (typeof alias === 'string') return [alias.toLowerCase().trim()].filter(Boolean);
  if (Array.isArray(alias)) return alias.map(a => String(a).toLowerCase().trim()).filter(Boolean);
  return [];
}
function addCommand(info, runFn) {
  // Support: registry.command('ping', fn) + registry.command({pattern:'ping', run:fn}) + registry.command({pattern:'ping'}, fn)
  if (typeof info === 'string') { info = { pattern: info, run: runFn }; runFn = null; }
  let pattern = '';
  let alias = [];
  let run = runFn;
  let extra = {};
  if (info && typeof info === 'object') {
    pattern = String(info.pattern || info.name || info.command || '').toLowerCase().trim();
    alias = [...new Set(normalizeAlias(info.alias || info.aliases))].filter(a => a !== pattern);
    extra = { ...info };
    delete extra.pattern; delete extra.name; delete extra.command; delete extra.alias; delete extra.aliases; delete extra.run;
    if (typeof info.run === 'function') run = info.run;
  }
  if (!pattern || typeof run !== 'function') {
    console.log('[POUNDZ] registry: invalid cmd skipped', pattern);
    return;
  }
  for (let i = commands.length - 1; i >= 0; i--) {
    if (commands[i].pattern === pattern) {
      console.log(`[POUNDZ] registry: duplicate .${pattern} replaced old (from ${commands[i]._file || 'unknown'})`);
      commands.splice(i, 1);
    }
  }
  const usedPatterns = new Set(commands.map(c => c.pattern));
  alias = alias.filter(a => {
    if (usedPatterns.has(a)) { console.log(`[POUNDZ] registry: alias .${a} already used as pattern, skipped for .${pattern}`); return false; }
    return true;
  });
  for (const c of commands) {
    const before = (c.alias || []).length;
    c.alias = (c.alias || []).filter(a => a !== pattern && !alias.includes(a));
    c.aliases = c.alias;
    if (c.alias.length !== before) console.log(`[POUNDZ] registry: alias collision - removed alias from .${c.pattern}, kept command`);
  }
  let _file = 'unknown';
  try {
    const stack = new Error().stack?.split('\n') || [];
    const line = stack.find(l => l.includes('plugins/') || l.includes('plugins\\')) || '';
    if (line) _file = line.split('/').pop()?.split('\\').pop()?.split(':')[0] || 'unknown';
  } catch {}
  if (!extra.category) {
    if (_file.includes('download')) extra.category = 'download';
    else if (_file.includes('group')) extra.category = 'group';
    else if (_file.includes('settings')) extra.category = 'settings';
    else if (_file.includes('owner')) extra.category = 'owner';
    else if (_file.includes('fun')) extra.category = 'fun';
    else if (_file.includes('tools')) extra.category = 'tools';
    else if (_file.includes('general') || _file.includes('main')) extra.category = 'general';
    else extra.category = 'general';
  }
  const entry = {
    pattern, name: pattern, alias, aliases: alias,
    category: 'general', desc: '', owner: false, group: false, admin: false, botAdmin: false,
    ...extra,
    pattern, name: pattern, alias, aliases: alias, run, _file,
  };
  commands.push(entry);
};
const onMessage = (fn) => { if (typeof fn === 'function' && !messageHooks.includes(fn)) messageHooks.push(fn); };
const onGroupUpdate = (fn) => { if (typeof fn === 'function' && !groupHandlers.includes(fn)) groupHandlers.push(fn); };
const find = (name) => {
  const n = String(name || '').toLowerCase().trim();
  if (!n) return null;
  return commands.find((c) => c.pattern === n || c.name === n || (Array.isArray(c.alias) && c.alias.includes(n)) || (Array.isArray(c.aliases) && c.aliases.includes(n))) || null;
};
const listByCategory = (cat) => commands.filter(c => (c.category || 'general').toLowerCase() === String(cat).toLowerCase());
const has = (name) => !!find(name);
module.exports = {
  command: addCommand,
  cmd: addCommand,
  register: addCommand,
  onMessage,
  onGroupUpdate,
  commands,
  messageHooks,
  groupHandlers,
  find,
  listByCategory,
  has,
};
console.log('[POUNDZ] lib/registry.js loaded - Supports command() + cmd() - FIXED');
