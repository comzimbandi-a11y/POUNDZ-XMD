// lib/registry.js
const commands = [];
const messageHooks = [];
const groupHandlers = [];
function cmd(opts, run){
  commands.push({ pattern: opts.pattern, alias: opts.alias||[], desc: opts.desc||'', category: opts.category||'general', owner: !!opts.owner, group: !!opts.group, admin: !!opts.admin, botAdmin: !!opts.botAdmin, run });
}
function find(name){ return commands.find(c=>c.pattern===name || (c.alias||[]).includes(name)); }
function onMessage(fn){ messageHooks.push(fn); }
function onGroup(fn){ groupHandlers.push(fn); }
module.exports = { commands, messageHooks, groupHandlers, cmd, find, onMessage, onGroup };
