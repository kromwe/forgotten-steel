import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,transition,decodeSave} from '../modern/engine/state.mjs';
test('movement respects exits and preserves original state',()=>{const s=newGame('Knight');assert.equal(transition(s,{type:'move',destination:'village'}),s);assert.equal(transition(s,{type:'move',destination:'forest'}).location,'forest');assert.equal(s.location,'crossroads');});
test('memory and inventory rewards are idempotent',()=>{let s=transition(newGame('Knight'),{type:'inspect'});assert.equal(transition(s,{type:'inspect'}),s);s=transition(s,{type:'move',destination:'forest'});s=transition(s,{type:'take',item:'branch'});assert.equal(transition(s,{type:'take',item:'branch'}),s);});
test('save roundtrip preserves zero health and rejects invalid data',()=>{const s={...newGame('Knight'),health:0};assert.deepEqual(decodeSave(JSON.stringify(s)),s);for(const bad of [null,{...s,version:2},{...s,health:101},{...s,inventory:['branch','branch']},{...s,location:'unknown'}])assert.throws(()=>decodeSave(JSON.stringify(bad)));assert.throws(()=>decodeSave('{'));});
