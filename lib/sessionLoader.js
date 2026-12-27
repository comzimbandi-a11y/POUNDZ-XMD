// lib/sessionLoader.js - loads SESSION_ID (base64 zip / creds)
const fs=require('fs'); const path=require('path');
async function loadSession(sessionId, dest){
  try{
    if(!sessionId) return false;
    fs.mkdirSync(dest,{recursive:true});
    // If SESSION_ID is base64 JSON of creds.json
    if(sessionId.startsWith('{')||sessionId.includes('creds')){
      fs.writeFileSync(path.join(dest,'creds.json'), sessionId);
      return true;
    }
    // If base64
    try{ const buf=Buffer.from(sessionId,'base64'); const txt=buf.toString(); if(txt.includes('creds')||txt.includes('me')){ fs.writeFileSync(path.join(dest,'creds.json'),txt); return true; } }catch{}
    console.log('[POUNDZMD] SESSION_ID format unknown - use .paircode / QR instead');
    return false;
  }catch(e){ console.log('loadSession failed:',e.message); return false; }
}
module.exports={ loadSession };
