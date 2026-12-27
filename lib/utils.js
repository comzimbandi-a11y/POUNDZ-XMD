// lib/utils.js
const num=(j)=>String(j||'').split(':')[0].split('@')[0].replace(/[^0-9]/g,'');
function unwrap(m){
  if(!m) return {};
  if(m.ephemeralMessage) return unwrap(m.ephemeralMessage.message);
  if(m.viewOnceMessage) return unwrap(m.viewOnceMessage.message);
  if(m.viewOnceMessageV2) return unwrap(m.viewOnceMessageV2.message);
  if(m.documentWithCaptionMessage) return unwrap(m.documentWithCaptionMessage.message);
  return m;
}
function getBody(m){
  m=unwrap(m);
  return m.conversation||m.extendedTextMessage?.text||m.imageMessage?.caption||m.videoMessage?.caption||m.documentMessage?.caption||'';
}
function getQuoted(mek,msg){
  const ctx=msg?.extendedTextMessage?.contextInfo||msg?.imageMessage?.contextInfo||msg?.videoMessage?.contextInfo||msg?.documentMessage?.contextInfo||null;
  if(!ctx?.quotedMessage) return null;
  return { message: unwrap(ctx.quotedMessage), participant: ctx.participant, stanzaId: ctx.stanzaId };
}
const runtime=()=>{ const s=Math.floor(process.uptime()); return `${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s`; };
module.exports={ num, unwrap, getBody, getQuoted, runtime };
