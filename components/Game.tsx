'use client'

import { Canvas } from '@react-three/fiber'
import { Sky, PointerLockControls, Stats } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import { Suspense } from 'react'
import World from './World'
import Player from './Player'
import UI from './UI'
import GameController from './GameController'
import NPCManager from './NPCManager'
import VehicleManager from './VehicleManager'
import WeatherSystem from './WeatherSystem'
import MissionSystem from './MissionSystem'

export default function Game() {
  return (
    <>
      <Canvas
        shadows
        camera={{ position: [0, 5, 10], fov: 75 }}
        gl={{ antialias: true }}
        style={{ width: '100vw', height: '100vh' }}
      >
        <Suspense fallback={null}>
          <Sky sunPosition={[100, 20, 100]} />
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[100, 100, 50]}
            intensity={1}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-50}
            shadow-camera-right={50}
            shadow-camera-top={50}
            shadow-camera-bottom={-50}
          />

          <Physics gravity={[0, -30, 0]} timeStep={1/60}>
            <World />
            <Player />
            <NPCManager />
            <VehicleManager />
          </Physics>

          <WeatherSystem />
          <MissionSystem />
          <GameController />
          <PointerLockControls />
          <Stats />
        </Suspense>
      </Canvas>
      <UI />
    </>
  )
}
