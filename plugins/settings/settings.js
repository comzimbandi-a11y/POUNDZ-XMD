 // plugins/settings/settings.js - POUNDZ-MD - FIXED PATHS ../../
const registry = require('../../lib/registry');
const settings = require('../../lib/settings');
const config = require('../../config');
const { num } = require('../../lib/utils');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
registry.command({ pattern: 'set', aliases: ['setting'], desc: 'Change setting', category: 'settings', owner: true, run: async (ctx) => {
  const { reply, args } = ctx;
  if (!args[0]) return reply(box('⚙️ SET', [`Usage: .set <key> <value>`, `Ex: .set mode private`, `Ex: .set prefix !`]));
  settings.setNow(args[0].toLowerCase(), args.slice(1).join(' ') || 'on');
  return reply(box('✅ SET', [`✅ ${args[0]} = ${args.slice(1).join(' ') || 'on'}`]));
}});
registry.command({ pattern: 'mode', desc: 'public/private', category: 'settings', owner: true, run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('⚙️ MODE', [`Current: ${settings.get('mode')}`, `Usage: .mode public | .mode private`]));
  const m = text.toLowerCase().trim();
  if (!['public','private'].includes(m)) return reply(box('❌ MODE', [`Use public or private`]));
  settings.setNow('mode', m);
  return reply(box('✅ MODE', [`✅ Mode = ${m}`]));
}});
registry.command({ pattern: 'prefix', desc: 'Change prefix', category: 'settings', owner: true, run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('⌨️ PREFIX', [`Current: ${settings.get('prefix')}`]));
  settings.setNow('prefix', text.trim());
  return reply(box('✅ PREFIX', [`✅ Prefix = ${text.trim()}`]));
}});
registry.command({ pattern: 'welcome', desc: 'Welcome on/off', category: 'settings', owner: true, run: async (ctx) => {
  const { reply, text } = ctx;
  const v = (text || 'on').toLowerCase() === 'on' ? 'on' : 'off';
  settings.setNow('welcome', v);
  return reply(box('✅ WELCOME', [`✅ Welcome = ${v}`]));
}});
registry.command({ pattern: 'antilink', desc: 'Antilink', category: 'settings', owner: true, run: async (ctx) => {
  const { reply, text } = ctx;
  const v = (text || 'on').toLowerCase();
  settings.setNow('antilink', ['on','off','delete','kick'].includes(v) ? v : 'on');
  return reply(box('✅ ANTILINK', [`✅ Antilink = ${settings.get('antilink')}`]));
}});
registry.command({ pattern: 'autoread', desc: 'Autoread', category: 'settings', owner: true, run: async (ctx) => {
  const { reply, text } = ctx;
  const v = (text || 'on').toLowerCase() === 'on' ? 'on' : 'off';
  settings.setNow('autoread', v);
  return reply(box('✅ AUTOREAD', [`✅ Autoread = ${v}`]));
}});
registry.command({ pattern: 'autobio', desc: 'Autobio', category: 'settings', owner: true, run: async (ctx) => {
  const { reply, text } = ctx;
  const v = (text || 'on').toLowerCase() === 'on' ? 'on' : 'off';
  settings.setNow('autobio', v);
  return reply(box('✅ AUTOBIO', [`✅ Autobio = ${v}`]));
}});
registry.command({ pattern: 'anticall', desc: 'Anticall', category: 'settings', owner: true, run: async (ctx) => {
  const { reply, text } = ctx;
  const v = (text || 'on').toLowerCase() === 'on' ? 'on' : 'off';
  settings.setNow('anticall', v);
  return reply(box('✅ ANTICALL', [`✅ Anticall = ${v}`]));
}});
registry.command({ pattern: 'setowner', desc: 'Set owner', category: 'settings', owner: true, run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('👑 SETOWNER', [`Usage: .setowner 263776196948`]));
  const n = num(text);
  settings.setNow('ownerNumber', n);
  return reply(box('✅ OWNER', [`✅ Owner = +${n}`]));
}});
console.log('[POUNDZ] plugins/settings/settings.js loaded - FIXED');
