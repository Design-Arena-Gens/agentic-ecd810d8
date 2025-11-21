'use client'

import { useRef, useEffect, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from '@/store/gameStore'

export default function VehicleManager() {
  const { vehicles, addVehicle } = useGameStore()

  useEffect(() => {
    // Spawn vehicles around the city
    const vehicleSpawns = [
      { pos: [15, 1, 5], type: 'car' as const },
      { pos: [-25, 1, 15], type: 'car' as const },
      { pos: [35, 1, -20], type: 'truck' as const },
      { pos: [-45, 1, -30], type: 'car' as const },
      { pos: [55, 1, 40], type: 'bike' as const },
      { pos: [-55, 1, 45], type: 'car' as const },
      { pos: [65, 1, -45], type: 'truck' as const },
      { pos: [-65, 1, -40], type: 'bike' as const },
    ]

    vehicleSpawns.forEach((spawn, i) => {
      addVehicle({
        id: `vehicle-${i}`,
        type: spawn.type,
        position: new THREE.Vector3(spawn.pos[0], spawn.pos[1], spawn.pos[2]),
        rotation: new THREE.Euler(0, Math.random() * Math.PI * 2, 0),
        velocity: new THREE.Vector3(),
        occupied: false,
        health: 100
      })
    })
  }, [])

  return (
    <>
      {vehicles.map((vehicle) => (
        <Vehicle key={vehicle.id} vehicle={vehicle} />
      ))}
    </>
  )
}

function Vehicle({ vehicle }: { vehicle: any }) {
  const vehicleRef = useRef<RapierRigidBody>(null)
  const { camera } = useThree()
  const {
    updateVehicle,
    playerInVehicle,
    currentVehicleId,
    enterVehicle,
    exitVehicle,
    keys,
    playerPosition,
    setPlayerPosition
  } = useGameStore()

  const [isPlayerNear, setIsPlayerNear] = useState(false)
  const rotation = useRef({ x: 0, y: vehicle.rotation.y })

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyF' && isPlayerNear && !playerInVehicle) {
        enterVehicle(vehicle.id)
        updateVehicle(vehicle.id, { occupied: true })
      } else if (e.code === 'KeyF' && playerInVehicle && currentVehicleId === vehicle.id) {
        exitVehicle()
        updateVehicle(vehicle.id, { occupied: false })
        if (vehicleRef.current) {
          const pos = vehicleRef.current.translation()
          setPlayerPosition(new THREE.Vector3(pos.x + 3, pos.y + 1, pos.z))
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isPlayerNear, playerInVehicle, currentVehicleId])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (playerInVehicle && currentVehicleId === vehicle.id && document.pointerLockElement) {
        rotation.current.y -= e.movementX * 0.002
      }
    }

    document.addEventListener('mousemove', handleMouseMove)
    return () => document.removeEventListener('mousemove', handleMouseMove)
  }, [playerInVehicle, currentVehicleId])

  useFrame((state, delta) => {
    if (!vehicleRef.current) return

    const pos = vehicleRef.current.translation()
    const vehiclePos = new THREE.Vector3(pos.x, pos.y, pos.z)

    // Check if player is near
    const distanceToPlayer = vehiclePos.distanceTo(playerPosition)
    setIsPlayerNear(distanceToPlayer < 4)

    // If player is driving this vehicle
    if (playerInVehicle && currentVehicleId === vehicle.id) {
      const velocity = new THREE.Vector3()
      const currentVel = vehicleRef.current.linvel()

      let speed = 0
      if (keys.KeyW) speed = vehicle.type === 'bike' ? 25 : vehicle.type === 'car' ? 20 : 15
      if (keys.KeyS) speed = -10

      const forwardDirection = new THREE.Vector3(
        Math.sin(rotation.current.y),
        0,
        Math.cos(rotation.current.y)
      )

      velocity.set(
        forwardDirection.x * speed,
        currentVel.y,
        forwardDirection.z * speed
      )

      vehicleRef.current.setLinvel(velocity, true)

      // Update rotation
      const currentRotation = vehicleRef.current.rotation()
      const newRotation = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(0, rotation.current.y, 0)
      )
      vehicleRef.current.setRotation(newRotation, true)

      // Update camera
      const cameraOffset = new THREE.Vector3(
        -Math.sin(rotation.current.y) * 8,
        4,
        -Math.cos(rotation.current.y) * 8
      )

      camera.position.set(
        pos.x + cameraOffset.x,
        pos.y + cameraOffset.y,
        pos.z + cameraOffset.z
      )
      camera.lookAt(pos.x, pos.y + 1, pos.z)

      setPlayerPosition(vehiclePos)
    }

    updateVehicle(vehicle.id, {
      position: vehiclePos,
      rotation: new THREE.Euler(0, rotation.current.y, 0)
    })
  })

  const dimensions = vehicle.type === 'bike'
    ? { width: 0.8, height: 1.2, length: 2 }
    : vehicle.type === 'car'
    ? { width: 2, height: 1.5, length: 4 }
    : { width: 2.5, height: 2.5, length: 6 }

  const color = vehicle.type === 'bike' ? '#e24a90' : vehicle.type === 'car' ? '#4a90e2' : '#90e24a'

  return (
    <group>
      <RigidBody
        ref={vehicleRef}
        colliders="cuboid"
        mass={vehicle.type === 'bike' ? 200 : vehicle.type === 'car' ? 1000 : 2000}
        position={[vehicle.position.x, vehicle.position.y, vehicle.position.z]}
        rotation={[vehicle.rotation.x, vehicle.rotation.y, vehicle.rotation.z]}
        linearDamping={0.5}
        angularDamping={0.5}
      >
        {/* Body */}
        <mesh castShadow position={[0, dimensions.height / 2, 0]}>
          <boxGeometry args={[dimensions.width, dimensions.height, dimensions.length]} />
          <meshStandardMaterial color={color} metalness={0.6} roughness={0.4} />
        </mesh>

        {/* Wheels */}
        {vehicle.type !== 'bike' && (
          <>
            <mesh position={[dimensions.width / 2 + 0.3, 0, dimensions.length / 3]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.4, 0.4, 0.3]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
            <mesh position={[-dimensions.width / 2 - 0.3, 0, dimensions.length / 3]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.4, 0.4, 0.3]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
            <mesh position={[dimensions.width / 2 + 0.3, 0, -dimensions.length / 3]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.4, 0.4, 0.3]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
            <mesh position={[-dimensions.width / 2 - 0.3, 0, -dimensions.length / 3]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.4, 0.4, 0.3]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
          </>
        )}
      </RigidBody>

      {/* Interaction prompt */}
      {isPlayerNear && !playerInVehicle && (
        <mesh position={[vehicle.position.x, vehicle.position.y + 3, vehicle.position.z]}>
          <planeGeometry args={[2, 0.5]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
        </mesh>
      )}
    </group>
  )
}
