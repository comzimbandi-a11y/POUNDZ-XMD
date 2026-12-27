// lib/server.js - keep Render alive
function startServer(name){
  const http=require('http');
  const port=process.env.PORT||3000;
  http.createServer((req,res)=>{ res.writeHead(200,{'Content-Type':'text/html'}); res.end(`<h1>${name} is Online 🦋</h1><p>POUNDZMD TECH SUPPORT</p>`); }).listen(port,()=>console.log(`[POUNDZMD] Server on ${port}`));
}
module.exports={ startServer };
