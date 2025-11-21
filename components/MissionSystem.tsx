'use client'

import { useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '@/store/gameStore'

export default function MissionSystem() {
  const { missions, addMission, activeMission, completeMission, playerPosition } = useGameStore()

  useEffect(() => {
    // Initialize missions
    const initialMissions = [
      {
        id: 'mission-1',
        title: 'Delivery Run',
        description: 'Deliver the package to the marked location',
        type: 'delivery' as const,
        target: new THREE.Vector3(50, 0, 50),
        reward: 500,
        completed: false,
        active: false
      },
      {
        id: 'mission-2',
        title: 'Clear the Area',
        description: 'Eliminate hostile NPCs in the downtown area',
        type: 'combat' as const,
        target: new THREE.Vector3(-40, 0, -40),
        reward: 1000,
        completed: false,
        active: false
      },
      {
        id: 'mission-3',
        title: 'Street Race',
        description: 'Race through the checkpoint course',
        type: 'race' as const,
        target: new THREE.Vector3(80, 0, -60),
        reward: 750,
        completed: false,
        active: false
      },
      {
        id: 'mission-4',
        title: 'Exploration',
        description: 'Visit the observation point on the outskirts',
        type: 'exploration' as const,
        target: new THREE.Vector3(-100, 0, 80),
        reward: 300,
        completed: false,
        active: false
      }
    ]

    initialMissions.forEach((mission) => {
      if (missions.findIndex(m => m.id === mission.id) === -1) {
        addMission(mission)
      }
    })
  }, [])

  useFrame(() => {
    if (!activeMission || !activeMission.target) return

    // Check if player reached target
    const distance = playerPosition.distanceTo(activeMission.target)
    if (distance < 5) {
      completeMission(activeMission.id)
    }
  })

  return null
}
