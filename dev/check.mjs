import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {validateSite} from '../api/_lib/validate.js';
import {APPS} from '../apps/index.js';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const site=JSON.parse(fs.readFileSync('data/site.json'));
const result=validateSite(site);
assert(result.ok,JSON.stringify(result.errors));
assert.equal(result.site.projects.length,site.projects.length);
assert.equal(result.site.settings.github,site.settings.github);
assert(!site.settings.contactEmail);
assert.equal(site.settings.displayName,'Viraaj Deshmukh');
assert.equal(new URL(site.settings.linkedin).pathname,'/in/virajdeshmukh1/');
for (const p of site.projects){
 assert(p.url.startsWith('https://github.com/deshmukh-viraj/'));
 assert(fs.existsSync('.'+p.cover));
 assert(p.steps.length && p.tools && p.question);
}
for (const app of APPS){
 for(const ext of ['js','css'])assert(fs.existsSync('apps/'+app+'.'+ext),app+'.'+ext);
}
for (const root of ['room','lib','apps','portfolio','desktop.html','project.html','index.html','main.js','shell.js','wm.js','data']){
 const files=fs.statSync(root).isDirectory()?fs.readdirSync(root,{recursive:true}).map(n=>path.join(root,n)):[root];
 for(const name of files){
   if(!/\.(html|js|json|css)$/.test(name)||name.includes('vendor')) continue;
   const text=fs.readFileSync(name,'utf8');
   assert(!/lefotugrapher|kayzee|kshitiz|mittal|my resume|résumé|example\.com|\.pdf\b/i.test(text),name);
   assert(!/viraaj[\s.-]*xp\b|wm-xp|\$\{nick\}\s+xp\b|fillText\(['"]xp['"]/i.test(text),name);
   for(const [,f] of text.matchAll(/(?:from\s+|import\s*(?:\(\s*)?)['"](\.[^'"]+\.js|three\/addons\/[^'"]+\.js)['"]/g)){
     const target=f.startsWith('three/')?f.replace('three/addons/','vendor/three/examples/jsm/'):path.join(path.dirname(name),f);
     assert(fs.existsSync(target),target);
   }
 }
}
for(const f of ['push-in.mp4','push-out.mp4','room.glb','projA.jpg','projB.jpg','projA_off.jpg']) assert(fs.statSync('room/'+f).size>100000);
for (const page of ['index.html','room/index.html','desktop.html']) {
 const html=fs.readFileSync(page,'utf8');
 assert(html.includes('Viraaj’s Room'),page);
 for (const [,href] of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) {
   if (!href.startsWith('https:')) assert(fs.existsSync(path.resolve(path.dirname(page),href)),href);
 }
}
const readme=fs.readFileSync('README.md','utf8');
for (const [,file] of readme.matchAll(/\]\((?!https?:)([^)]+)\)/g)) assert(fs.existsSync(file),file);
assert.equal(fs.readFileSync('docs/tour.gif').subarray(0,6).toString(),'GIF89a');
console.log('Verified site data, profile links, projects, room assets, module paths and '+APPS.length+' apps.');
