// Game state management
import { gameData } from './gameData.js';

export class GameState {
  constructor() {
    this.reset();
  }
  
  reset() {
    // Player information
    this.playerName = '';
    this.playerHealth = 100;
    this.playerMaxHealth = 100;
    
    // Game progress
    this.currentLocation = 'crossroads';
    this.visitedLocations = new Set(['crossroads']);
    this.locationVisitCounts = { 'crossroads': 1 }; // Track visit counts for corpse decay
    this.completedObjectives = new Set();
    this.knownInformation = new Set();
    this.memoryFragments = [];
    this.recoveredMemoryIds = [];
    this.memoryRecovered = 0; // 0-100%
    
    // Inventory
    this.inventory = [];
    this.worldState = null;
    this.captureWorldState = null;
    this.equippedWeapon = null;
    this.equippedArmor = null;
    

    
    // Game flags
    this.flags = {
      metChildren: false,
      savedChildren: false,
      visitedVillage: false,
      defeatedVillageMonster: false,
      rememberedKnight: false,
      rememberedWizard: false,
      rememberedQueen: false,
      foundTower: false,
      triggerWolfDeathStory: false,
      blacksmithOfferedSword: false
    };
  }
  
  newGame(playerName) {
    this.reset();
    this.playerName = playerName;
    this.saveGame();
  }
  
  saveGame() {
    const saveData = {
      schemaVersion: 1,
      worldState: this.captureWorldState ? this.captureWorldState() : this.worldState,
      playerName: this.playerName,
      playerHealth: this.playerHealth,
      playerMaxHealth: this.playerMaxHealth,
      currentLocation: this.currentLocation,
      visitedLocations: Array.from(this.visitedLocations),
      locationVisitCounts: this.locationVisitCounts,
      completedObjectives: Array.from(this.completedObjectives),
      knownInformation: Array.from(this.knownInformation),
      memoryRecovered: this.memoryRecovered,
      memoryFragments: this.memoryFragments,
      recoveredMemoryIds: this.recoveredMemoryIds,
      inventory: this.inventory,
      equippedWeapon: this.equippedWeapon,
      equippedArmor: this.equippedArmor,
      flags: this.flags
    };
    
    try {
      localStorage.setItem('forgottenSteel_saveGame', JSON.stringify(saveData));
      return true;
    } catch (error) {
      console.warn('Save unavailable:', error);
      return false;
    }
  }
  
  loadFromSave(saveData) {
    this.worldState = saveData.worldState || null;
    this.playerName = saveData.playerName || '';
    this.playerHealth = saveData.playerHealth ?? 100;
    this.playerMaxHealth = saveData.playerMaxHealth || 100;
    this.currentLocation = saveData.currentLocation || 'crossroads';
    this.visitedLocations = new Set(saveData.visitedLocations || ['crossroads']);
    this.locationVisitCounts = saveData.locationVisitCounts || { 'crossroads': 1 };
    this.completedObjectives = new Set(saveData.completedObjectives || []);
    this.knownInformation = new Set(saveData.knownInformation || []);
    this.memoryRecovered = saveData.memoryRecovered || 0;
    this.memoryFragments = saveData.memoryFragments || [];
    this.recoveredMemoryIds = saveData.recoveredMemoryIds || [];
    this.inventory = saveData.inventory || [];
    this.equippedWeapon = saveData.equippedWeapon || null;
    this.equippedArmor = saveData.equippedArmor || null;
    this.flags = saveData.flags || {
      metChildren: false,
      savedChildren: false,
      visitedVillage: false,
      defeatedVillageMonster: false,
      rememberedKnight: false,
      rememberedWizard: false,
      rememberedQueen: false,
      foundTower: false,
      triggerWolfDeathStory: false,
      blacksmithOfferedSword: false
    };
    
    // Ensure new flags exist in loaded save data
    if (!this.flags.hasOwnProperty('blacksmithOfferedSword')) {
      this.flags.blacksmithOfferedSword = false;
    }
    
    // Always reset story trigger flags when loading
    this.flags.triggerWolfDeathStory = false;
    
    return true;
  }
  
  changeLocation(newLocation) {
    this.currentLocation = newLocation;
    this.visitedLocations.add(newLocation);
    
    // Increment visit count for corpse decay tracking
    if (!this.locationVisitCounts[newLocation]) {
      this.locationVisitCounts[newLocation] = 0;
    }
    this.locationVisitCounts[newLocation]++;
    
    this.saveGame();
    return true;
  }
  
  getLocationVisitCount(location) {
    return this.locationVisitCounts[location] || 0;
  }
  
  addToInventory(item) {
    this.inventory.push(item);
    this.saveGame();
    return true;
  }
  
  removeFromInventory(itemId) {
    const index = this.inventory.findIndex(item => item.id === itemId);
    if (index !== -1) {
      const item = this.inventory[index];
      this.inventory.splice(index, 1);
      this.saveGame();
      return item;
    }
    return null;
  }
  
  equipWeapon(weaponId) {
    const weapon = this.inventory.find(item => item.id === weaponId && item.type === 'weapon');
    if (weapon) {
      this.equippedWeapon = weapon;
      this.saveGame();
      return true;
    }
    return false;
  }
  
  equipArmor(armorId) {
    const armor = this.inventory.find(item => item.id === armorId && item.type === 'armor');
    if (armor) {
      this.equippedArmor = armor;
      this.saveGame();
      return true;
    }
    return false;
  }
  
  completeObjective(objectiveId) {
    this.completedObjectives.add(objectiveId);
    
    // Update memory recovered based on objectives
    this.updateMemoryRecovered();
    
    this.saveGame();
    return true;
  }
  
  updateMemoryRecovered() {
    // Calculate memory recovered based on completed objectives and flags
    let memoryPoints = 0;
    
    // Each memory-related flag adds to the memory recovered
    if (this.flags.rememberedKnight) memoryPoints += 25;
    if (this.flags.rememberedWizard) memoryPoints += 25;
    if (this.flags.rememberedQueen) memoryPoints += 25;
    
    // Additional memory points from completed objectives
    memoryPoints += this.completedObjectives.size * 5;
    
    // Cap at 100%
    this.memoryRecovered = Math.min(100, memoryPoints);
  }
  
  setFlag(flagName, value = true) {
    if (typeof flagName === 'string' && !['__proto__', 'constructor', 'prototype'].includes(flagName)) {
      this.flags[flagName] = value;
      
      // If this is a memory-related flag, update memory recovered
      if (flagName.startsWith('remembered')) {
        this.updateMemoryRecovered();
      }
      
      this.saveGame();
      return true;
    }
    return false;
  }
  
  getFlag(flagName) {
    return this.flags[flagName] || false;
  }
  
  takeDamage(amount) {
    this.playerHealth = Math.max(0, this.playerHealth - amount);
    this.saveGame();
    return this.playerHealth > 0;
  }
  
  heal(amount) {
    this.playerHealth = Math.min(this.playerMaxHealth, this.playerHealth + amount);
    this.saveGame();
    return true;
  }
  
  isObjectiveCompleted(objectiveId) {
    return this.completedObjectives.has(objectiveId);
  }
  
  hasVisitedLocation(location) {
    return this.visitedLocations.has(location);
  }
  
  hasItem(itemId) {
    return this.inventory.some(item => item.id === itemId);
  }

  getCurrentLocationData() {
    return gameData.locations[this.currentLocation];
  }
}