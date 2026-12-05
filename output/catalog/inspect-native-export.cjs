const fs=require('fs'),path=require('path');
const p=path.join(__dirname,'claude-design-catalog-final.html');
const s=fs.readFileSync(p,'utf8').replace(/data:[^"'\s)]+/g,'[EMBEDDED-ASSET]');
console.log(s.slice(0,2600));console.log(s.slice(-3400));
