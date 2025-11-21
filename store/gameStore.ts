import { create } from 'zustand'
import * as THREE from 'three'

export interface Mission {
  id: string
  title: string
  description: string
  type: 'delivery' | 'combat' | 'race' | 'exploration'
  target?: THREE.Vector3
  reward: number
  completed: boolean
  active: boolean
}

export interface NPC {
  id: string
  position: THREE.Vector3
  health: number
  hostile: boolean
  velocity: THREE.Vector3
  state: 'idle' | 'patrol' | 'chase' | 'flee' | 'combat'
}

export interface Vehicle {
  id: string
  type: 'car' | 'bike' | 'truck'
  position: THREE.Vector3
  rotation: THREE.Euler
  velocity: THREE.Vector3
  occupied: boolean
  health: number
}

interface GameState {
  // Player state
  playerPosition: THREE.Vector3
  playerHealth: number
  playerArmor: number
  playerMoney: number
  playerWeapon: string
  playerAmmo: number
  playerInVehicle: boolean
  currentVehicleId: string | null
  playerLevel: number
  playerXP: number

  // World state
  timeOfDay: number
  weatherType: 'clear' | 'rain' | 'fog' | 'storm'

  // NPCs
  npcs: NPC[]

  // Vehicles
  vehicles: Vehicle[]

  // Missions
  missions: Mission[]
  activeMission: Mission | null

  // Game state
  isPaused: boolean
  wantedLevel: number

  // Input
  keys: { [key: string]: boolean }

  // Actions
  setPlayerPosition: (pos: THREE.Vector3) => void
  setPlayerHealth: (health: number) => void
  setPlayerArmor: (armor: number) => void
  addMoney: (amount: number) => void
  spendMoney: (amount: number) => boolean
  setPlayerWeapon: (weapon: string) => void
  setPlayerAmmo: (ammo: number) => void
  enterVehicle: (vehicleId: string) => void
  exitVehicle: () => void
  addXP: (amount: number) => void

  setTimeOfDay: (time: number) => void
  setWeather: (weather: 'clear' | 'rain' | 'fog' | 'storm') => void

  addNPC: (npc: NPC) => void
  updateNPC: (id: string, updates: Partial<NPC>) => void
  removeNPC: (id: string) => void
  damageNPC: (id: string, damage: number) => void

  addVehicle: (vehicle: Vehicle) => void
  updateVehicle: (id: string, updates: Partial<Vehicle>) => void
  removeVehicle: (id: string) => void

  addMission: (mission: Mission) => void
  startMission: (id: string) => void
  completeMission: (id: string) => void

  setWantedLevel: (level: number) => void
  togglePause: () => void

  setKey: (key: string, pressed: boolean) => void
}

export const useGameStore = create<GameState>((set) => ({
  // Initial player state
  playerPosition: new THREE.Vector3(0, 2, 0),
  playerHealth: 100,
  playerArmor: 100,
  playerMoney: 1000,
  playerWeapon: 'pistol',
  playerAmmo: 100,
  playerInVehicle: false,
  currentVehicleId: null,
  playerLevel: 1,
  playerXP: 0,

  // Initial world state
  timeOfDay: 12,
  weatherType: 'clear',

  // Initial collections
  npcs: [],
  vehicles: [],
  missions: [],
  activeMission: null,

  // Initial game state
  isPaused: false,
  wantedLevel: 0,
  keys: {},

  // Player actions
  setPlayerPosition: (pos) => set({ playerPosition: pos }),
  setPlayerHealth: (health) => set({ playerHealth: Math.max(0, Math.min(100, health)) }),
  setPlayerArmor: (armor) => set({ playerArmor: Math.max(0, Math.min(100, armor)) }),
  addMoney: (amount) => set((state) => ({ playerMoney: state.playerMoney + amount })),
  spendMoney: (amount) => {
    let success = false
    set((state) => {
      if (state.playerMoney >= amount) {
        success = true
        return { playerMoney: state.playerMoney - amount }
      }
      return state
    })
    return success
  },
  setPlayerWeapon: (weapon) => set({ playerWeapon: weapon }),
  setPlayerAmmo: (ammo) => set({ playerAmmo: Math.max(0, ammo) }),
  enterVehicle: (vehicleId) => set({ playerInVehicle: true, currentVehicleId: vehicleId }),
  exitVehicle: () => set({ playerInVehicle: false, currentVehicleId: null }),
  addXP: (amount) => set((state) => {
    const newXP = state.playerXP + amount
    const newLevel = Math.floor(newXP / 1000) + 1
    return { playerXP: newXP, playerLevel: newLevel }
  }),

  // World actions
  setTimeOfDay: (time) => set({ timeOfDay: time % 24 }),
  setWeather: (weather) => set({ weatherType: weather }),

  // NPC actions
  addNPC: (npc) => set((state) => ({ npcs: [...state.npcs, npc] })),
  updateNPC: (id, updates) => set((state) => ({
    npcs: state.npcs.map((npc) => (npc.id === id ? { ...npc, ...updates } : npc))
  })),
  removeNPC: (id) => set((state) => ({ npcs: state.npcs.filter((npc) => npc.id !== id) })),
  damageNPC: (id, damage) => set((state) => ({
    npcs: state.npcs.map((npc) => {
      if (npc.id === id) {
        const newHealth = Math.max(0, npc.health - damage)
        return { ...npc, health: newHealth }
      }
      return npc
    }).filter((npc) => npc.health > 0)
  })),

  // Vehicle actions
  addVehicle: (vehicle) => set((state) => ({ vehicles: [...state.vehicles, vehicle] })),
  updateVehicle: (id, updates) => set((state) => ({
    vehicles: state.vehicles.map((v) => (v.id === id ? { ...v, ...updates } : v))
  })),
  removeVehicle: (id) => set((state) => ({ vehicles: state.vehicles.filter((v) => v.id !== id) })),

  // Mission actions
  addMission: (mission) => set((state) => ({ missions: [...state.missions, mission] })),
  startMission: (id) => set((state) => ({
    missions: state.missions.map((m) => (m.id === id ? { ...m, active: true } : m)),
    activeMission: state.missions.find((m) => m.id === id) || null
  })),
  completeMission: (id) => set((state) => {
    const mission = state.missions.find((m) => m.id === id)
    if (mission) {
      return {
        missions: state.missions.map((m) => (m.id === id ? { ...m, completed: true, active: false } : m)),
        activeMission: null,
        playerMoney: state.playerMoney + mission.reward,
        playerXP: state.playerXP + mission.reward
      }
    }
    return state
  }),

  // Game state actions
  setWantedLevel: (level) => set({ wantedLevel: Math.max(0, Math.min(5, level)) }),
  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  // Input actions
  setKey: (key, pressed) => set((state) => ({ keys: { ...state.keys, [key]: pressed } })),
}))
