'use client'

import { useRef, useEffect, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from '@/store/gameStore'

export default function Player() {
  const playerRef = useRef<RapierRigidBody>(null)
  const { camera } = useThree()
  const [isLocked, setIsLocked] = useState(false)

  const {
    playerHealth,
    playerInVehicle,
    keys,
    setKey,
    setPlayerPosition,
    setPlayerHealth,
    playerWeapon,
    playerAmmo,
    setPlayerAmmo,
    npcs,
    damageNPC,
    setWantedLevel,
    wantedLevel,
    addXP
  } = useGameStore()

  const velocity = useRef(new THREE.Vector3())
  const direction = useRef(new THREE.Vector3())
  const rotation = useRef({ x: 0, y: 0 })
  const canShoot = useRef(true)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setKey(e.code, true)
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      setKey(e.code, false)
    }

    const handlePointerLockChange = () => {
      setIsLocked(document.pointerLockElement !== null)
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement && !playerInVehicle) {
        rotation.current.y -= e.movementX * 0.002
        rotation.current.x -= e.movementY * 0.002
        rotation.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, rotation.current.x))
      }
    }

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && isLocked && canShoot.current && playerAmmo > 0) {
        shoot()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUp)
    document.addEventListener('pointerlockchange', handlePointerLockChange)
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mousedown', handleMouseDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUp)
      document.removeEventListener('pointerlockchange', handlePointerLockChange)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mousedown', handleMouseDown)
    }
  }, [isLocked, playerAmmo, playerInVehicle])

  const shoot = () => {
    if (!canShoot.current || playerAmmo <= 0) return

    canShoot.current = false
    setPlayerAmmo(playerAmmo - 1)

    // Raycast to detect hits
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera)

    // Check if we hit an NPC
    let hitNPC = false
    npcs.forEach((npc) => {
      const distance = camera.position.distanceTo(npc.position)
      if (distance < 100) {
        const direction = new THREE.Vector3().subVectors(npc.position, camera.position).normalize()
        const cameraDirection = new THREE.Vector3()
        camera.getWorldDirection(cameraDirection)

        const angle = direction.angleTo(cameraDirection)
        if (angle < 0.1) {
          damageNPC(npc.id, 34)
          hitNPC = true
          addXP(10)

          if (npc.hostile) {
            setWantedLevel(Math.max(1, wantedLevel))
          } else {
            setWantedLevel(wantedLevel + 1)
          }
        }
      }
    })

    setTimeout(() => {
      canShoot.current = true
    }, playerWeapon === 'pistol' ? 500 : playerWeapon === 'rifle' ? 150 : 1000)
  }

  useFrame((state, delta) => {
    if (!playerRef.current || playerInVehicle) return

    const player = playerRef.current
    const pos = player.translation()
    setPlayerPosition(new THREE.Vector3(pos.x, pos.y, pos.z))

    // Update camera
    camera.position.set(pos.x, pos.y + 1.7, pos.z)
    camera.rotation.set(rotation.current.x, rotation.current.y, 0)

    // Movement
    direction.current.set(0, 0, 0)

    if (keys.KeyW) direction.current.z -= 1
    if (keys.KeyS) direction.current.z += 1
    if (keys.KeyA) direction.current.x -= 1
    if (keys.KeyD) direction.current.x += 1

    if (direction.current.length() > 0) {
      direction.current.normalize()

      // Rotate direction based on camera
      const cameraRotation = rotation.current.y
      const rotatedDirection = new THREE.Vector3(
        direction.current.x * Math.cos(cameraRotation) - direction.current.z * Math.sin(cameraRotation),
        0,
        direction.current.x * Math.sin(cameraRotation) + direction.current.z * Math.cos(cameraRotation)
      )

      const speed = keys.ShiftLeft ? 12 : 5
      velocity.current.set(rotatedDirection.x * speed, player.linvel().y, rotatedDirection.z * speed)
    } else {
      velocity.current.set(0, player.linvel().y, 0)
    }

    // Jump
    if (keys.Space && Math.abs(player.linvel().y) < 0.1) {
      velocity.current.y = 8
    }

    player.setLinvel(velocity.current, true)

    // Health regeneration
    if (playerHealth < 100 && Math.random() < 0.002) {
      setPlayerHealth(playerHealth + 0.5)
    }
  })

  if (playerInVehicle) return null

  return (
    <RigidBody
      ref={playerRef}
      colliders="ball"
      mass={1}
      position={[0, 5, 0]}
      enabledRotations={[false, false, false]}
      linearDamping={2}
    >
      <mesh castShadow>
        <capsuleGeometry args={[0.5, 1]} />
        <meshStandardMaterial color="#4a90e2" />
      </mesh>
    </RigidBody>
  )
}
