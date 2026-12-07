import {mkdir,cp,rm} from 'node:fs/promises';
const out='dist';
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const f of ['index.html','style.css','app.mjs','engine'])await cp('modern/'+f,out+'/'+f,{recursive:true});
await cp('src/assets',out+'/assets',{recursive:true});
console.log('Modern static build complete');