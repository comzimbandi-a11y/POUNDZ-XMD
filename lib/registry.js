// lib/registry.js - POUNDZ-MD - FINAL - ACCEPTS ALL STYLES - cmd + command + name/pattern
const commands = [];
const messageHooks = [];
const groupHandlers = [];

function cmd(opts, run) {
  // Style: cmd("ping", run)
  if (typeof opts === 'string') {
    if (typeof run === 'function') {
      if (!commands.find(c => c.pattern === opts)) commands.push({ pattern: opts, alias: [], desc: '', category: 'general', owner: false, group: false, admin: false, botAdmin: false, run });
      return;
    }
    return;
  }

  // Style: cmd({pattern / name, alias / aliases}, run) OR cmd({pattern, run: fn})
  if (opts && typeof opts === 'object') {
    const pattern = opts.pattern || opts.name || opts.command;
    if (!pattern) return;
    // run can be 2nd arg OR opts.run / opts.handler / opts.execute
    const fn = typeof run === 'function' ? run : (opts.run || opts.handler || opts.execute);
    if (typeof fn !== 'function') return;
    if (commands.find(c => c.pattern === pattern)) return; // no double load

    const aliases = opts.alias || opts.aliases || [];
    commands.push({
      pattern: pattern,
      alias: Array.isArray(aliases) ? aliases : [aliases],
      desc: opts.desc || opts.description || '',
      category: opts.category || opts.type || 'general',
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
  name = String(name).toLowerCase().trim();
  return commands.find(c => c.pattern === name || (c.alias || []).includes(name));
}

function onMessage(fn) { if (typeof fn === 'function') messageHooks.push(fn); }
function onGroup(fn) { if (typeof fn === 'function') groupHandlers.push(fn); }

// ALIAS - so BOTH work: registry.cmd AND registry.command
const command = cmd;

module.exports = { commands, messageHooks, groupHandlers, cmd, command, find, onMessage, onGroup };
