// Copy only public website assets. The Node/Vercel backend stays outside the static build.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const base=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(base,'dist');
fs.mkdirSync(out,{recursive:true});
for(const entry of fs.readdirSync(base)){
 if(!['room','data','apps','lib','portfolio','vendor'].includes(entry)&&!/^\w+\.(html|css|js)$/.test(entry)) continue;
 const dest=path.join(out,entry);
 fs.cpSync(path.join(base,entry),dest,{recursive:true});
}
for(const f of ['index.html','desktop.html','project.html','room/index.html','portfolio/index.html']){
 const name=path.join(out,f);
 fs.writeFileSync(name,fs.readFileSync(name,'utf8').replace('<html lang="en">','<html lang="en" data-static>'));
}
const doc=JSON.parse(fs.readFileSync(path.join(out,'data/site.json')));
doc.projects=doc.projects.filter(p=>p.visible!==false);
fs.writeFileSync(path.join(out,'data/site.json'),JSON.stringify(doc));
console.log('Built static portfolio with '+doc.projects.length+' projects in dist/');
