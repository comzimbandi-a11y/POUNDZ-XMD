// lib/connection.js
const settings=require('./settings');
async function onConnected(conn, settings, runtime){
  console.log('[POUNDZMD] onConnected - bot online');
  try{
    const bio=`🦋 POUNDZMD | ${settings.get('prefix')||'.'}menu | Owner: Dev Poundz`;
    await conn.updateProfileStatus(bio).catch(()=>{});
  }catch{}
}
module.exports={ onConnected };
