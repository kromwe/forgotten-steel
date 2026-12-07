import {mkdir,cp,rm} from 'node:fs/promises';
const out='dist';
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const f of ['index.html','style.css','app.mjs','engine'])await cp('modern/'+f,out+'/'+f,{recursive:true});
await cp('src/assets',out+'/assets',{recursive:true});
console.log('Modern static build complete');
import {access} from 'node:fs/promises';
for(const f of ['backgrounds/title_background.webp','backgrounds/crossroads.webp','backgrounds/forest.webp','backgrounds/village.webp','characters/knight_idle.png','characters/knight_walk.png','logo/game_logo.png',...['inventory','journal','map','save','load','settings'].map(x=>'ui/'+x+'.png'),'ui/button_normal.webp','ui/button_hover.webp','ui/interface_frame.webp'])await access(out+'/assets/images/'+f);
