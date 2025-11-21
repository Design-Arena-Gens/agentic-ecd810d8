'use client'

import { RigidBody } from '@react-three/rapier'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

export default function World() {
  return (
    <>
      {/* Ground */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh receiveShadow position={[0, -0.5, 0]}>
          <boxGeometry args={[500, 1, 500]} />
          <meshStandardMaterial color="#2a5a3a" />
        </mesh>
      </RigidBody>

      {/* City Buildings */}
      <Buildings />

      {/* Roads */}
      <Roads />

      {/* Street lights */}
      <StreetLights />

      {/* Props */}
      <Props />
    </>
  )
}

function Buildings() {
  const buildings = [
    // Downtown skyscrapers
    { pos: [20, 15, 20], size: [10, 30, 10], color: '#4a4a4a' },
    { pos: [-20, 20, 20], size: [12, 40, 12], color: '#5a5a5a' },
    { pos: [40, 12, -10], size: [8, 24, 8], color: '#3a3a3a' },
    { pos: [-40, 18, -20], size: [14, 36, 10], color: '#4a4a5a' },
    { pos: [0, 25, -40], size: [15, 50, 15], color: '#2a2a3a' },

    // Mid-rise buildings
    { pos: [60, 8, 30], size: [12, 16, 8], color: '#5a4a4a' },
    { pos: [-60, 6, 40], size: [10, 12, 10], color: '#4a5a4a' },
    { pos: [35, 7, 60], size: [8, 14, 12], color: '#4a4a5a' },
    { pos: [-30, 5, -60], size: [10, 10, 8], color: '#5a5a5a' },

    // Residential blocks
    { pos: [80, 4, 0], size: [15, 8, 20], color: '#6a5a4a' },
    { pos: [-80, 4, 20], size: [12, 8, 18], color: '#5a6a5a' },
    { pos: [70, 3.5, -50], size: [10, 7, 15], color: '#5a5a6a' },
    { pos: [-70, 3.5, -40], size: [14, 7, 12], color: '#6a6a5a' },

    // Commercial buildings
    { pos: [100, 6, 60], size: [20, 12, 15], color: '#4a5a6a' },
    { pos: [-100, 5, -60], size: [18, 10, 20], color: '#5a4a6a' },
  ]

  return (
    <>
      {buildings.map((building, i) => (
        <RigidBody key={i} type="fixed" colliders="cuboid">
          <mesh
            castShadow
            receiveShadow
            position={building.pos as [number, number, number]}
          >
            <boxGeometry args={building.size as [number, number, number]} />
            <meshStandardMaterial color={building.color} />
          </mesh>
        </RigidBody>
      ))}
    </>
  )
}

function Roads() {
  const roads = [
    // Main streets
    { pos: [0, 0.01, 0], size: [500, 0.1, 15], rotation: [0, 0, 0] },
    { pos: [0, 0.01, 0], size: [15, 0.1, 500], rotation: [0, 0, 0] },

    // Cross streets
    { pos: [50, 0.01, 0], size: [15, 0.1, 500], rotation: [0, 0, 0] },
    { pos: [-50, 0.01, 0], size: [15, 0.1, 500], rotation: [0, 0, 0] },
    { pos: [0, 0.01, 50], size: [500, 0.1, 15], rotation: [0, 0, 0] },
    { pos: [0, 0.01, -50], size: [500, 0.1, 15], rotation: [0, 0, 0] },

    // Additional roads
    { pos: [100, 0.01, 0], size: [15, 0.1, 300], rotation: [0, 0, 0] },
    { pos: [-100, 0.01, 0], size: [15, 0.1, 300], rotation: [0, 0, 0] },
  ]

  return (
    <>
      {roads.map((road, i) => (
        <mesh
          key={i}
          position={road.pos as [number, number, number]}
          rotation={road.rotation as [number, number, number]}
        >
          <boxGeometry args={road.size as [number, number, number]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
      ))}
    </>
  )
}

function StreetLights() {
  const lights: JSX.Element[] = []

  for (let x = -200; x <= 200; x += 40) {
    for (let z = -200; z <= 200; z += 40) {
      if (Math.abs(x) < 10 || Math.abs(z) < 10 || Math.abs(x - 50) < 10 || Math.abs(x + 50) < 10) {
        lights.push(
          <group key={`light-${x}-${z}`} position={[x, 0, z]}>
            <mesh position={[0, 4, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 8]} />
              <meshStandardMaterial color="#333" />
            </mesh>
            <pointLight position={[0, 7, 0]} intensity={20} distance={30} color="#ffa500" />
            <mesh position={[0, 7.5, 0]}>
              <sphereGeometry args={[0.5]} />
              <meshStandardMaterial color="#ffcc00" emissive="#ffaa00" emissiveIntensity={2} />
            </mesh>
          </group>
        )
      }
    }
  }

  return <>{lights}</>
}

function Props() {
  return (
    <>
      {/* Trees */}
      {Array.from({ length: 50 }).map((_, i) => {
        const angle = (i / 50) * Math.PI * 2
        const radius = 150 + Math.random() * 50
        const x = Math.cos(angle) * radius
        const z = Math.sin(angle) * radius

        return (
          <group key={`tree-${i}`} position={[x, 0, z]}>
            <mesh position={[0, 2, 0]}>
              <cylinderGeometry args={[0.5, 0.5, 4]} />
              <meshStandardMaterial color="#4a3520" />
            </mesh>
            <mesh position={[0, 5, 0]}>
              <coneGeometry args={[3, 6, 8]} />
              <meshStandardMaterial color="#2a5a2a" />
            </mesh>
          </group>
        )
      })}

      {/* Benches */}
      {Array.from({ length: 20 }).map((_, i) => {
        const x = (Math.random() - 0.5) * 180
        const z = (Math.random() - 0.5) * 180

        return (
          <RigidBody key={`bench-${i}`} type="fixed" colliders="cuboid">
            <mesh position={[x, 0.5, z]}>
              <boxGeometry args={[2, 0.5, 0.8]} />
              <meshStandardMaterial color="#8B4513" />
            </mesh>
          </RigidBody>
        )
      })}
    </>
  )
}
