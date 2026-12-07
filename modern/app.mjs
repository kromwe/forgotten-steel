import {newGame,transition,decodeSave} from './engine/state.mjs';
const $=id=>document.getElementById(id);
const key='forgottenSteel.modern.v1';
const scenes={
crossroads:{title:'The Crossroads',art:'Forest_Path.png',text:'You awaken on a lonely forest road. Your past is lost, but something in the earth seems familiar.',actions:[['Inspect the ground',{type:'inspect'}],['Follow the forest path',{type:'move',destination:'forest'}]]},
forest:{title:'The Forest',art:'Forest_Path.png',text:'The trees close around you. A sturdy fallen branch lies beside the trail. A village is visible beyond the woods.',actions:[['Take the branch',{type:'take',item:'branch'}],['Continue to village',{type:'move',destination:'village'}],['Return to crossroads',{type:'move',destination:'crossroads'}]]},
village:{title:'Village Entrance',art:'Village_Entrance.png',text:'A quiet village stands before you. This is the boundary of the modern foundation prototype.',actions:[['Return to forest',{type:'move',destination:'forest'}]]}};
let state=newGame('Knight');
function status(s){$('status').textContent=s}
function render(){const scene=scenes[state.location];$('location').textContent=scene.title;$('health-bar').value=state.health;$('health').textContent='Health '+state.health+' / 100';if($('art').getAttribute('src')!=='./assets/images/'+scene.art)$('art').src='./assets/images/'+scene.art;$('art').alt=scene.title;$('narrative').textContent=scene.text;$('details').textContent='Inventory: '+(state.inventory.join(', ')||'Empty')+' · Memories: '+state.memories.length;$('actions').replaceChildren();for(const [label,action] of scene.actions){if(action.type==='inspect'&&state.memories.length||action.type==='take'&&state.inventory.includes('branch'))continue;const button=document.createElement('button');button.textContent=label;button.addEventListener('click',()=>act(action));$('actions').append(button)}}
function act(action){const next=transition(state,action);status(next===state?'That action is unavailable.':action.type==='inspect'?'A fragment of your past returns.':action.type==='take'?'Branch collected.':'');state=next;render()}
$('save').onclick=()=>{try{const raw=JSON.stringify(state);decodeSave(raw);localStorage.setItem(key,raw);status('Game saved.');refreshContinue()}catch{status('Save failed. Your current game is unchanged.')}};
$('load').onclick=()=>{try{const raw=localStorage.getItem(key);if(!raw){status('No modern save found.');return}const next=decodeSave(raw);state=next;render();status('Game loaded.')}catch{status('Save could not be loaded. Existing data was preserved.')}};
$('mode').onclick=()=>{const f=$('classic');f.hidden=!f.hidden;$('mode').textContent=f.hidden?'Enable Classic mode':'Disable Classic mode'};
$('classic').onsubmit=e=>{e.preventDefault();const c=$('command').value.trim().toLowerCase();$('command').value='';if(c==='look'){render();status('You look around.');return}if(c==='inventory'){status(state.inventory.join(', ')||'Inventory empty.');return}if(c==='examine ground'||c==='inspect ground')act({type:'inspect'});else if(c==='take branch')act({type:'take',item:'branch'});else if(/^go (forest|village|crossroads)$/.test(c))act({type:'move',destination:c.slice(3)});else status('Commands: look, inventory, inspect ground, take branch, go forest/village/crossroads.')};
$('music').onclick=async()=>{const a=$('theme');if(!a.paused){a.pause();$('music').textContent='Play music';return}try{a.volume=Number($('volume').value)/100;await a.play();$('music').textContent='Pause music'}catch{status('Music unavailable.')}};
render();
function refreshContinue(){try{$('continue').disabled=!localStorage.getItem(key)}catch{$('continue').disabled=true}}
function showGame(){ $('title-screen').hidden=true;$('game').hidden=false;render()}
$('new').onclick=()=>{state=newGame('Knight');showGame();status('')};
$('continue').onclick=()=>{try{state=decodeSave(localStorage.getItem(key));showGame();status('Game loaded.')}catch{$('title-status').textContent='Save could not be loaded. Existing data was preserved.'}};
$('menu').onclick=()=>{$('game').hidden=true;$('title-screen').hidden=false;refreshContinue()};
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
