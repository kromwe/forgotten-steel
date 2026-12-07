import {newGame,transition,decodeSave} from './engine/state.mjs';
const $=id=>document.getElementById(id);
const key='forgottenSteel.modern.v1';
const scenes={
crossroads:{title:'The Crossroads',art:'backgrounds/crossroads.webp',text:'You awaken on a lonely forest road. Your past is lost, but something in the earth seems familiar.',actions:[['Inspect the ground',{type:'inspect'}],['Follow the forest path',{type:'move',destination:'forest'}]]},
forest:{title:'The Forest',art:'backgrounds/forest.webp',text:'The trees close around you. A sturdy fallen branch lies beside the trail. A village is visible beyond the woods.',actions:[['Take the branch',{type:'take',item:'branch'}],['Continue to village',{type:'move',destination:'village'}],['Return to crossroads',{type:'move',destination:'crossroads'}]]},
village:{title:'Village Entrance',art:'backgrounds/village.webp',text:'A quiet village stands before you. This is the boundary of the modern foundation prototype.',actions:[['Return to forest',{type:'move',destination:'forest'}]]}};
let state=newGame('Knight');
let moving=false;
let motion=null;
let generation=0;
const routes={crossroads:[[[48,77],[43,72]],[[48,77],[52,64],[56,49]]],forest:[[[48,77],[60,74]],[[48,77],[53,65],[59,48]],[[48,77],[42,85]]],village:[[[48,77],[43,85]]]};
const entries={crossroads:{forest:[56,49],default:[48,77]},forest:{crossroads:[42,85],village:[59,48],default:[48,77]},village:{forest:[43,85],default:[48,77]}};
let position=[48,77];
const entry=(location,from)=>entries[location][from]||entries[location].default;
function place(p){position=p;$('knight').style.left=p[0]+'%';$('knight').style.top=p[1]+'%';$('knight').style.transform='translate(-50%,-100%) scale('+depthScale(p[1])+')';}
const depthScale=y=>Math.max(.55,Math.min(1.05,.55+(y-49)*.45/27));
function cancelMovement(){generation++;motion?.cancel();motion=null;moving=false;$('knight').classList.remove('walking');$('scene').classList.remove('traveling');for(const el of document.querySelectorAll('#game button,#game input'))el.disabled=false;}
function status(s){$('status').textContent=s}
function render(){const scene=scenes[state.location];$('location').textContent=scene.title;$('health-bar').value=state.health;$('health').textContent='Health '+state.health+' / 100';if($('art').getAttribute('src')!=='./assets/images/'+scene.art)$('art').src='./assets/images/'+scene.art;$('art').alt=scene.title;$('narrative').textContent=state.location==='forest'&&state.inventory.includes('branch')?'The trees close around you. A village is visible beyond the woods.':state.location==='crossroads'&&state.memories.length?'The lonely road stretches into the woods. A fragment of your past has returned.':scene.text;$('details').textContent='Inventory: '+(state.inventory.join(', ')||'Empty')+' · Memories: '+state.memories.length;$('actions').replaceChildren();$('hotspots').replaceChildren();for(const [index,[label,action]] of scene.actions.entries()){if(action.type==='inspect'&&state.memories.length||action.type==='take'&&state.inventory.includes('branch'))continue;const button=document.createElement('button');button.textContent=label;button.dataset.symbol=action.type==='move'?'➜':action.type==='take'?'✦':'⌕';button.addEventListener('click',()=>act(action,index));$('actions').append(button);const spot=document.createElement('button');spot.textContent=label;spot.className='spot-'+index;const [x,y]=routes[state.location][index].at(-1);spot.style.left=x+'%';spot.style.top=y+'%';spot.addEventListener('click',()=>act(action,index));$('hotspots').append(spot)}}
async function act(action,index){
if(moving)return;
const next=transition(state,action);
if(next===state){status('That action is unavailable.');return}
if(index===undefined)index=scenes[state.location].actions.findIndex(([,a])=>a.type===action.type&&a.destination===action.destination&&a.item===action.item);
const route=routes[state.location][index]||[[48,77]];const from=state.location;const target=route.at(-1);
const token=++generation;moving=true;
const knight=$('knight');knight.dataset.facing=target[0]<position[0]?'left':'right';knight.classList.add('walking');$('scene').classList.add('traveling');
for(const el of document.querySelectorAll('#game button,#game input'))if(el.id!=='menu')el.disabled=true;
status('Moving…');
try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof knight.animate==='function'){const path=[position,...route.slice(1)];if(path.length===1)path.push(target);const frames=path.map(([x,y])=>({left:x+'%',top:y+'%',transform:'translate(-50%,-100%) scale('+depthScale(y)+')',transformOrigin:'50% 100%'}));const distance=path.slice(1).reduce((d,p,i)=>d+Math.hypot(p[0]-path[i][0],p[1]-path[i][1]),0);motion=knight.animate(frames,{duration:Math.max(450,distance*65),easing:'linear',fill:'forwards'});await motion.finished}}
catch{if(token!==generation)return}
if(token!==generation)return;
cancelMovement();state=next;place(action.type==='move'?entry(state.location,from):target);render();if(action.type==='move'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('art').animate?.([{opacity:.25},{opacity:1}],{duration:450});status(action.type==='inspect'?'A fragment of your past returns.':action.type==='take'?'Branch collected.':'');
}
$('save').onclick=()=>{try{const raw=JSON.stringify(state);decodeSave(raw);localStorage.setItem(key,raw);status('Game saved.');refreshContinue()}catch{status('Save failed. Your current game is unchanged.')}};
$('load').onclick=()=>{try{const raw=localStorage.getItem(key);if(!raw){status('No modern save found.');return}const next=decodeSave(raw);state=next;place(entry(state.location));render();status('Game loaded.')}catch{status('Save could not be loaded. Existing data was preserved.')}};
$('mode').onclick=()=>{const f=$('classic');f.hidden=!f.hidden;$('mode').textContent=f.hidden?'Enable Classic mode':'Disable Classic mode'};
$('classic').onsubmit=e=>{e.preventDefault();if(moving)return;const c=$('command').value.trim().toLowerCase();$('command').value='';if(c==='look'){render();status('You look around.');return}if(c==='inventory'){status(state.inventory.join(', ')||'Inventory empty.');return}if(c==='examine ground'||c==='inspect ground')act({type:'inspect'});else if(c==='take branch')act({type:'take',item:'branch'});else if(/^go (forest|village|crossroads)$/.test(c))act({type:'move',destination:c.slice(3)});else status('Commands: look, inventory, inspect ground, take branch, go forest/village/crossroads.')};
$('music').onclick=async()=>{const a=$('theme');if(!a.paused){a.pause();$('music').textContent='Play music';return}try{a.volume=Number($('volume').value)/100;await a.play();$('music').textContent='Pause music'}catch{status('Music unavailable.')}};
render();
function refreshContinue(){try{$('continue').disabled=!localStorage.getItem(key)}catch{$('continue').disabled=true}}
function showGame(){place(entry(state.location)); $('title-screen').hidden=true;$('game').hidden=false;render()}
$('new').onclick=()=>{cancelMovement();state=newGame('Knight');showGame();status('')};
$('continue').onclick=()=>{cancelMovement();try{state=decodeSave(localStorage.getItem(key));showGame();status('Game loaded.')}catch{$('title-status').textContent='Save could not be loaded. Existing data was preserved.'}};
$('menu').onclick=()=>{cancelMovement();$('game').hidden=true;$('title-screen').hidden=false;refreshContinue()};
function panel(title,lines,settings=false){$('overlay-title').textContent=title;$('overlay-content').replaceChildren();for(const line of lines){const p=document.createElement('p');p.textContent=line;$('overlay-content').append(p)}$('preferences').hidden=!settings;$('overlay').showModal()}
$('inventory').onclick=()=>panel('Inventory',state.inventory.length?state.inventory.map(x=>x==='branch'?'Sturdy branch':x):['Your inventory is empty.']);
$('journal').onclick=()=>panel('Journal',['Chapter I — Awakening',state.memories.length?'A fragment of your past has returned.':'Your identity remains a mystery.']);
$('map').onclick=()=>panel('World map',['Crossroads — Forest — Village','Current location: '+scenes[state.location].title]);
$('settings').onclick=$('title-settings').onclick=()=>panel('Settings',[],true);
$('close-overlay').onclick=()=>$('overlay').close();
$('volume').oninput=()=>{const v=Number($('volume').value);$('theme').volume=v/100;$('volume-value').textContent=v+'%';try{localStorage.setItem(key+'.volume',String(v))}catch{}};
try{const v=localStorage.getItem(key+'.volume');if(v!==null&&Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=100)$('volume').value=v}catch{}
$('volume-value').textContent=$('volume').value+'%';$('theme').volume=Number($('volume').value)/100;
refreshContinue();
