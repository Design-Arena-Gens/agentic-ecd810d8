'use client'

import { useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from '@/store/gameStore'

export default function GameController() {
  const { setTimeOfDay, timeOfDay } = useGameStore()

  // Day-night cycle
  useFrame((state, delta) => {
    const newTime = (timeOfDay + delta * 0.5) % 24
    setTimeOfDay(newTime)
  })

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (document.pointerLockElement) {
          document.exitPointerLock()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  return null
}
