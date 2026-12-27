// lib/settings.js
const fs=require('fs'); const path=require('path');
const file=path.join(__dirname,'../data/settings.json');
let data={};
try{ data=JSON.parse(fs.readFileSync(file,'utf8')); }catch{ data={}; }
function save(){ try{ fs.mkdirSync(path.dirname(file),{recursive:true}); fs.writeFileSync(file,JSON.stringify(data,null,2)); }catch{} }
function get(k,def){ return data[k]!==undefined?data[k]:def; }
function set(k,v){ data[k]=v; save(); return v; }
module.exports={ get, set, all:()=>data };
