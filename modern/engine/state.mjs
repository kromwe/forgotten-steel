// Executable domain prototype; migrate to typed interfaces after toolchain selection.
export const SAVE_VERSION = 1;
export const locations = Object.freeze(['crossroads', 'forest', 'village']);
const exits = Object.freeze({crossroads: ['forest'], forest: ['crossroads','village'], village: ['forest']});
export function newGame(name) {
  if (typeof name !== 'string' || !name.trim() || name.length > 80) throw new Error('Invalid character name');
  return {version: SAVE_VERSION, name: name.trim(), location: 'crossroads', health: 100, inventory: [], memories: []};
}
export function transition(state, action) {
  switch (action.type) {
    case 'move':
      if (!exits[state.location]?.includes(action.destination)) return state;
      return {...state, location: action.destination};
    case 'inspect':
      if (state.location !== 'crossroads' || state.memories.includes('awakening')) return state;
      return {...state, memories: [...state.memories, 'awakening']};
    case 'take':
      if (state.location !== 'forest' || action.item !== 'branch' || state.inventory.includes('branch')) return state;
      return {...state, inventory: [...state.inventory, 'branch']};
    default: return state;
  }
}
export function decodeSave(raw) {
  const s = JSON.parse(raw);
  const validList = (a, allowed) => Array.isArray(a) && a.every(x => allowed.includes(x)) && new Set(a).size === a.length;
  if (!s || s.version !== SAVE_VERSION || typeof s.name !== 'string' || !s.name.trim() || s.name.length > 80 || !locations.includes(s.location) || !Number.isInteger(s.health) || s.health < 0 || s.health > 100 || !validList(s.inventory,['branch']) || !validList(s.memories,['awakening'])) throw new Error('Invalid or unsupported save');
  return {version:s.version,name:s.name,location:s.location,health:s.health,inventory:[...s.inventory],memories:[...s.memories]};
}
