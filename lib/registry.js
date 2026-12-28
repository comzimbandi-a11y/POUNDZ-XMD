// lib/registry.js - POUNDZ-MD - FINAL FIXED - ACCEPTS ALL STYLES - cmd + command + name/pattern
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
      if (!commands.find(c => c.pattern === pattern)) {
        commands.push({ pattern, alias: [], desc: '', category: 'general', owner: false, group: false, admin: false, botAdmin: false, run });
      }
      return;
    }
    return;
  }

  // Style: cmd({pattern / name, alias / aliases}, run) OR cmd({pattern, run: fn})
  if (opts && typeof opts === 'object') {
    const pattern = cleanName(opts.pattern || opts.name || opts.command);
    if (!pattern) return;
    // run can be 2nd arg OR opts.run / opts.handler / opts.execute
    const fn = typeof run === 'function' ? run : (opts.run || opts.handler || opts.execute);
    if (typeof fn !== 'function') return;
    if (commands.find(c => c.pattern === pattern)) return; // no double load

    let aliases = opts.alias || opts.aliases || [];
    if (!Array.isArray(aliases)) aliases = [aliases];
    aliases = aliases.map(cleanName).filter(Boolean).filter(a => a !== pattern);

    commands.push({
      pattern,
      alias: [...new Set(aliases)],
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

// ALIAS - so BOTH work: registry.cmd AND registry.command
const command = cmd;

module.exports = { commands, messageHooks, groupHandlers, cmd, command, find, onMessage, onGroup, cleanName };
console.log('[POUNDZ] lib/registry.js loaded - FINAL FIXED');
