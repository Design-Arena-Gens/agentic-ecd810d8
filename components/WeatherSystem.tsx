'use client'

import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '@/store/gameStore'

export default function WeatherSystem() {
  const { weatherType, setWeather } = useGameStore()
  const particlesRef = useRef<THREE.Points>(null)

  useEffect(() => {
    // Randomly change weather every 2 minutes
    const interval = setInterval(() => {
      const weathers: Array<'clear' | 'rain' | 'fog' | 'storm'> = ['clear', 'rain', 'fog', 'storm']
      const newWeather = weathers[Math.floor(Math.random() * weathers.length)]
      setWeather(newWeather)
    }, 120000)

    return () => clearInterval(interval)
  }, [])

  useFrame((state, delta) => {
    if (!particlesRef.current) return

    if (weatherType === 'rain' || weatherType === 'storm') {
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array

      for (let i = 1; i < positions.length; i += 3) {
        positions[i] -= delta * (weatherType === 'storm' ? 30 : 20)

        if (positions[i] < -20) {
          positions[i] = 20
          positions[i - 1] = (Math.random() - 0.5) * 100
          positions[i + 1] = (Math.random() - 0.5) * 100
        }
      }

      particlesRef.current.geometry.attributes.position.needsUpdate = true
    }
  })

  // Generate rain particles
  const particleCount = weatherType === 'rain' || weatherType === 'storm' ? 5000 : 0
  const particles = new Float32Array(particleCount * 3)

  for (let i = 0; i < particleCount * 3; i += 3) {
    particles[i] = (Math.random() - 0.5) * 100
    particles[i + 1] = Math.random() * 40 - 20
    particles[i + 2] = (Math.random() - 0.5) * 100
  }

  if (weatherType === 'clear') {
    return null
  }

  return (
    <group>
      {/* Fog */}
      {(weatherType === 'fog' || weatherType === 'storm') && (
        <fog attach="fog" args={['#999999', 10, weatherType === 'fog' ? 50 : 70]} />
      )}

      {/* Rain/Snow particles */}
      {(weatherType === 'rain' || weatherType === 'storm') && particleCount > 0 && (
        <points ref={particlesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={particleCount}
              array={particles}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.1}
            color={weatherType === 'storm' ? '#6666ff' : '#aaaaaa'}
            transparent
            opacity={0.6}
            sizeAttenuation
          />
        </points>
      )}
    </group>
  )
}
