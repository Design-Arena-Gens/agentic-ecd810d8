'use client'

import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from '@/store/gameStore'

export default function NPCManager() {
  const { npcs, addNPC, updateNPC, playerPosition, wantedLevel } = useGameStore()

  useEffect(() => {
    // Spawn initial NPCs
    const spawnPositions = [
      [10, 1, 10], [-15, 1, 20], [25, 1, -15], [-30, 1, -25],
      [40, 1, 30], [-40, 1, 35], [50, 1, -40], [-50, 1, -35],
      [15, 1, 50], [-20, 1, -50], [60, 1, 10], [-60, 1, -10],
      [70, 1, 60], [-70, 1, -60], [80, 1, -20], [-80, 1, 25],
    ]

    spawnPositions.forEach((pos, i) => {
      addNPC({
        id: `npc-${i}`,
        position: new THREE.Vector3(pos[0], pos[1], pos[2]),
        health: 100,
        hostile: Math.random() < 0.2,
        velocity: new THREE.Vector3(),
        state: 'idle'
      })
    })
  }, [])

  return (
    <>
      {npcs.map((npc) => (
        <NPC key={npc.id} npc={npc} />
      ))}
    </>
  )
}

function NPC({ npc }: { npc: any }) {
  const npcRef = useRef<RapierRigidBody>(null)
  const { updateNPC, playerPosition, wantedLevel, setPlayerHealth, playerHealth } = useGameStore()
  const stateTimer = useRef(0)
  const patrolTarget = useRef(new THREE.Vector3())
  const canAttack = useRef(true)

  useEffect(() => {
    patrolTarget.current.set(
      npc.position.x + (Math.random() - 0.5) * 40,
      1,
      npc.position.z + (Math.random() - 0.5) * 40
    )
  }, [])

  useFrame((state, delta) => {
    if (!npcRef.current) return

    const pos = npcRef.current.translation()
    const npcPos = new THREE.Vector3(pos.x, pos.y, pos.z)
    const distanceToPlayer = npcPos.distanceTo(playerPosition)

    stateTimer.current += delta

    let newState = npc.state
    const velocity = new THREE.Vector3()

    // State machine
    if (npc.hostile || wantedLevel > 0) {
      if (distanceToPlayer < 50) {
        newState = 'chase'

        // Move towards player
        const direction = new THREE.Vector3()
          .subVectors(playerPosition, npcPos)
          .normalize()

        velocity.set(direction.x * 4, npcRef.current.linvel().y, direction.z * 4)

        // Attack if close
        if (distanceToPlayer < 3 && canAttack.current) {
          canAttack.current = false
          setPlayerHealth(playerHealth - 5)
          setTimeout(() => {
            canAttack.current = true
          }, 1000)
        }
      } else {
        newState = 'patrol'
      }
    } else {
      if (distanceToPlayer < 3) {
        newState = 'idle'
      } else {
        newState = 'patrol'
      }
    }

    // Patrol behavior
    if (newState === 'patrol') {
      const distanceToTarget = npcPos.distanceTo(patrolTarget.current)

      if (distanceToTarget < 2 || stateTimer.current > 10) {
        patrolTarget.current.set(
          npc.position.x + (Math.random() - 0.5) * 40,
          1,
          npc.position.z + (Math.random() - 0.5) * 40
        )
        stateTimer.current = 0
      }

      const direction = new THREE.Vector3()
        .subVectors(patrolTarget.current, npcPos)
        .normalize()

      velocity.set(direction.x * 2, npcRef.current.linvel().y, direction.z * 2)
    }

    npcRef.current.setLinvel(velocity, true)

    if (newState !== npc.state) {
      updateNPC(npc.id, { state: newState, position: npcPos })
    } else {
      updateNPC(npc.id, { position: npcPos })
    }
  })

  return (
    <RigidBody
      ref={npcRef}
      colliders="ball"
      mass={1}
      position={[npc.position.x, npc.position.y, npc.position.z]}
      enabledRotations={[false, true, false]}
      linearDamping={2}
    >
      <mesh castShadow>
        <capsuleGeometry args={[0.4, 0.8]} />
        <meshStandardMaterial color={npc.hostile ? '#e24a4a' : '#4ae24a'} />
      </mesh>
      {/* Health bar */}
      <mesh position={[0, 1.5, 0]} rotation={[0, Math.PI / 4, 0]}>
        <planeGeometry args={[1, 0.1]} />
        <meshBasicMaterial color={npc.health > 50 ? '#00ff00' : npc.health > 25 ? '#ffff00' : '#ff0000'} />
      </mesh>
    </RigidBody>
  )
}
