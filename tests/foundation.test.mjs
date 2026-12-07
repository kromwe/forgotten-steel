import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/js/gameState.js';
import { MemorySystem } from '../src/js/memorySystem.js';
import { gameData } from '../src/js/gameData.js';

const storage = new Map();
globalThis.localStorage = {
  setItem(key, value) { storage.set(key, value); },
  getItem(key) { return storage.get(key) ?? null; }
};
const saved = () => JSON.parse(localStorage.getItem('forgottenSteel_saveGame'));

test('new game and crossroads memory persist', () => {
  const state = new GameState();
  state.newGame('Knight');
  const feature = gameData.locations.crossroads.features.find(f => f.onExamine);
  feature.onExamine(state, { print() {} });
  assert.ok(state.memoryFragments.includes('crossroads_battle'));
  assert.equal(state.getFlag('rememberedAmbush'), true);
  const restored = new GameState();
  restored.loadFromSave(saved());
  assert.deepEqual(restored.memoryFragments, state.memoryFragments);
  assert.equal(restored.getFlag('rememberedAmbush'), true);
  feature.onExamine(restored, { print() {} });
  assert.equal(restored.memoryFragments.length, 1);
});

test('zero health survives save and restore', () => {
  const state = new GameState();
  state.newGame('Knight');
  assert.equal(state.takeDamage(100), false);
  const restored = new GameState();
  restored.loadFromSave(saved());
  assert.equal(restored.playerHealth, 0);
});

test('registered memory is recovered once and survives reload', () => {
  const state = new GameState();
  state.newGame('Knight');
  const terminal = { printHTML() {} };
  const system = new MemorySystem(state, terminal, null, null);
  system.registerMemory('test-memory', { title: 'Test memory' });
  assert.equal(system.recoverMemory('test-memory'), true);
  assert.equal(system.recoverMemory('test-memory'), false);
  assert.equal(state.knownInformation.size, 1);
  const restored = new GameState();
  restored.loadFromSave(saved());
  const loaded = new MemorySystem(restored, terminal, null, null);
  loaded.registerMemory('test-memory', { title: 'Test memory' });
  assert.equal(loaded.isMemoryRecovered('test-memory'), true);
  assert.equal(loaded.recoverMemory('test-memory'), false);
});

test('legacy saves initialize missing memory fields', () => {
  const state = new GameState();
  state.loadFromSave({ playerName: 'Knight' });
  assert.deepEqual(state.memoryFragments, []);
  assert.deepEqual(state.recoveredMemoryIds, []);
});
