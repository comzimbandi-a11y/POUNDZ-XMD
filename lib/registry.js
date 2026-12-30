// lib/registry.js - POUNDZ-MD - FIXED - NO DUPLICATE PATTERN OR ALIAS
const commands = [];
const messageHooks = [];
const groupHandlers = [];

function cleanName(n) {
  if (!n) return '';
  return String(n).toLowerCase().trim().replace(/^[./!]/, '').replace(/\s+/g, '');
}

function cmd(opts, run) {
  // Style: cmd("ping", run)
  if (typeof opts === 'string') {
    const pattern = cleanName(opts);
    if (!pattern) return;
    if (typeof run === 'function') {
      if (find(pattern)) return; // Block if pattern OR alias already exists
      commands.push({ pattern, alias: [], desc: '', category: 'general', owner: false, group: false, admin: false, botAdmin: false, run });
    }
    return;
  }

  // Style: cmd({pattern / name, alias / aliases}, run) OR cmd({pattern, run: fn})
  if (opts && typeof opts === 'object') {
    const pattern = cleanName(opts.pattern || opts.name || opts.command);
    if (!pattern) return;
    const fn = typeof run === 'function' ? run : (opts.run || opts.handler || opts.execute);
    if (typeof fn !== 'function') return;

    // FIX: Block if pattern OR any alias already taken
    if (find(pattern)) {
      console.log(`[POUNDZ] ⚠️ DUPLICATE BLOCKED: .${pattern} already exists - skipped from ${opts.category || 'unknown'}`);
      return;
    }

    let aliases = opts.alias || opts.aliases || [];
    if (!Array.isArray(aliases)) aliases = [aliases];
    aliases = aliases.map(cleanName).filter(Boolean).filter(a => a !== pattern);
    // FIX: Remove aliases that are already taken by another command
    const cleanAliases = [];
    for (const a of aliases) {
      if (find(a)) { console.log(`[POUNDZ] ⚠️ ALIAS BLOCKED: .${a} already exists - removed from .${pattern}`); continue; }
      cleanAliases.push(a);
    }

    commands.push({
      pattern,
      alias: [...new Set(cleanAliases)],
      desc: opts.desc || opts.description || '',
      category: (opts.category || opts.type || 'general').toLowerCase(),
      owner: !!(opts.owner || opts.ownerOnly || opts.isOwner),
      group: !!(opts.group || opts.groupOnly || opts.isGroup),
      admin: !!(opts.admin || opts.adminOnly || opts.isAdmin),
      botAdmin: !!(opts.botAdmin || opts.botAdminOnly || opts.isBotAdmin),
      run: fn
    });
  }
}

function find(name) {
  if (!name) return null;
  name = cleanName(name);
  if (!name) return null;
  return commands.find(c => c.pattern === name || (c.alias || []).includes(name));
}

function onMessage(fn) { if (typeof fn === 'function') messageHooks.push(fn); }
function onGroup(fn) { if (typeof fn === 'function') groupHandlers.push(fn); }

// FIX: Clear on reload - prevents 580 fake count
function clearCommands() { commands.length = 0; }
function getCommands() { return commands; }

// ALIAS - so BOTH work: registry.cmd AND registry.command
const command = cmd;

module.exports = { commands, messageHooks, groupHandlers, cmd, command, find, onMessage, onGroup, cleanName, clearCommands, getCommands };
console.log('[POUNDZ] lib/registry.js loaded - FIXED - NO DUPLICATE ALIAS');
