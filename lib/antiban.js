// lib/antiban.js - simple anti-ban: delay + no spam
const lastSend=new Map();
async function safeSend(conn, jid, content, opts){
  const now=Date.now(); const last=lastSend.get(jid)||0;
  if(now-last<1000) await new Promise(r=>setTimeout(r,1000-(now-last)));
  lastSend.set(jid,Date.now());
  return conn.sendMessage(jid, content, opts);
}
module.exports={ safeSend };
