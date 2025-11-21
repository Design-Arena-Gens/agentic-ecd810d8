'use client'

import { useEffect, useState } from 'react'
import { useGameStore } from '@/store/gameStore'

export default function UI() {
  const {
    playerHealth,
    playerArmor,
    playerMoney,
    playerWeapon,
    playerAmmo,
    playerInVehicle,
    wantedLevel,
    timeOfDay,
    weatherType,
    missions,
    activeMission,
    startMission,
    playerLevel,
    playerXP
  } = useGameStore()

  const [showMissions, setShowMissions] = useState(false)
  const [showHelp, setShowHelp] = useState(true)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyM') {
        setShowMissions(!showMissions)
      }
      if (e.code === 'KeyH') {
        setShowHelp(!showHelp)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [showMissions, showHelp])

  const formatTime = (time: number) => {
    const hours = Math.floor(time)
    const minutes = Math.floor((time % 1) * 60)
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
  }

  const xpToNextLevel = (playerLevel * 1000)
  const xpProgress = (playerXP % 1000) / 1000 * 100

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      pointerEvents: 'none',
      fontFamily: 'monospace',
      color: '#fff',
      textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
    }}>
      {/* Top left - Stats */}
      <div style={{
        position: 'absolute',
        top: 20,
        left: 20,
        background: 'rgba(0,0,0,0.7)',
        padding: '15px',
        borderRadius: '8px',
        minWidth: '200px'
      }}>
        <div style={{ fontSize: '18px', marginBottom: '10px', color: '#4a90e2' }}>
          Level {playerLevel}
        </div>
        <div style={{ marginBottom: '5px', background: '#333', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ width: `${xpProgress}%`, height: '100%', background: '#4a90e2', transition: 'width 0.3s' }} />
        </div>
        <div style={{ fontSize: '12px', marginBottom: '10px', color: '#aaa' }}>
          XP: {playerXP % 1000} / 1000
        </div>

        <div style={{ marginBottom: '5px' }}>
          <span style={{ color: '#e24a4a' }}>❤</span> Health: {Math.round(playerHealth)}%
        </div>
        <div style={{ marginBottom: '5px', background: '#333', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
          <div style={{ width: `${playerHealth}%`, height: '100%', background: '#e24a4a' }} />
        </div>

        <div style={{ marginBottom: '5px', marginTop: '10px' }}>
          <span style={{ color: '#4ae2e2' }}>🛡</span> Armor: {Math.round(playerArmor)}%
        </div>
        <div style={{ marginBottom: '10px', background: '#333', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
          <div style={{ width: `${playerArmor}%`, height: '100%', background: '#4ae2e2' }} />
        </div>

        <div style={{ marginTop: '10px' }}>
          💰 Money: ${playerMoney}
        </div>

        {!playerInVehicle && (
          <>
            <div style={{ marginTop: '10px' }}>
              🔫 Weapon: {playerWeapon}
            </div>
            <div>
              📦 Ammo: {playerAmmo}
            </div>
          </>
        )}

        {wantedLevel > 0 && (
          <div style={{ marginTop: '10px', color: '#ff4444', fontWeight: 'bold' }}>
            ⭐ Wanted Level: {'★'.repeat(wantedLevel)}
          </div>
        )}
      </div>

      {/* Top right - Time and Weather */}
      <div style={{
        position: 'absolute',
        top: 20,
        right: 20,
        background: 'rgba(0,0,0,0.7)',
        padding: '15px',
        borderRadius: '8px',
        textAlign: 'right'
      }}>
        <div style={{ fontSize: '24px', marginBottom: '5px' }}>
          🕐 {formatTime(timeOfDay)}
        </div>
        <div style={{ fontSize: '16px' }}>
          {weatherType === 'clear' && '☀️ Clear'}
          {weatherType === 'rain' && '🌧️ Rain'}
          {weatherType === 'fog' && '🌫️ Fog'}
          {weatherType === 'storm' && '⛈️ Storm'}
        </div>
      </div>

      {/* Active Mission */}
      {activeMission && (
        <div style={{
          position: 'absolute',
          top: 120,
          right: 20,
          background: 'rgba(0,0,0,0.7)',
          padding: '15px',
          borderRadius: '8px',
          minWidth: '250px',
          border: '2px solid #4a90e2'
        }}>
          <div style={{ fontSize: '18px', marginBottom: '5px', color: '#4ae24a' }}>
            📍 Active Mission
          </div>
          <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '5px' }}>
            {activeMission.title}
          </div>
          <div style={{ fontSize: '14px', color: '#ccc' }}>
            {activeMission.description}
          </div>
          <div style={{ fontSize: '14px', marginTop: '10px', color: '#e2e24a' }}>
            💰 Reward: ${activeMission.reward}
          </div>
        </div>
      )}

      {/* Mission List */}
      {showMissions && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0,0,0,0.9)',
          padding: '30px',
          borderRadius: '12px',
          minWidth: '500px',
          maxHeight: '70vh',
          overflowY: 'auto',
          pointerEvents: 'all',
          border: '3px solid #4a90e2'
        }}>
          <h2 style={{ marginTop: 0, marginBottom: '20px', color: '#4ae24a' }}>Available Missions</h2>
          {missions.filter(m => !m.completed).map((mission) => (
            <div
              key={mission.id}
              style={{
                background: mission.active ? 'rgba(74, 144, 226, 0.2)' : 'rgba(255,255,255,0.1)',
                padding: '15px',
                marginBottom: '10px',
                borderRadius: '8px',
                border: mission.active ? '2px solid #4ae24a' : 'none'
              }}
            >
              <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '5px' }}>
                {mission.title}
              </div>
              <div style={{ fontSize: '14px', color: '#ccc', marginBottom: '10px' }}>
                {mission.description}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#e2e24a' }}>💰 ${mission.reward}</span>
                {!mission.active && (
                  <button
                    onClick={() => startMission(mission.id)}
                    style={{
                      background: '#4a90e2',
                      color: '#fff',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 'bold'
                    }}
                  >
                    Start Mission
                  </button>
                )}
                {mission.active && (
                  <span style={{ color: '#4ae24a', fontWeight: 'bold' }}>ACTIVE</span>
                )}
              </div>
            </div>
          ))}
          <div style={{ marginTop: '20px', textAlign: 'center', color: '#aaa' }}>
            Press M to close
          </div>
        </div>
      )}

      {/* Help/Controls */}
      {showHelp && (
        <div style={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          background: 'rgba(0,0,0,0.7)',
          padding: '15px',
          borderRadius: '8px',
          maxWidth: '400px'
        }}>
          <div style={{ fontSize: '16px', marginBottom: '10px', color: '#4a90e2', fontWeight: 'bold' }}>
            Controls
          </div>
          <div style={{ fontSize: '13px', lineHeight: '1.6' }}>
            <div>🖱️ <strong>Click</strong> to lock pointer and look around</div>
            <div>⌨️ <strong>WASD</strong> - Move</div>
            <div>⌨️ <strong>Shift</strong> - Sprint</div>
            <div>⌨️ <strong>Space</strong> - Jump</div>
            <div>🖱️ <strong>Left Click</strong> - Shoot</div>
            <div>⌨️ <strong>F</strong> - Enter/Exit Vehicle</div>
            <div>⌨️ <strong>M</strong> - Missions Menu</div>
            <div>⌨️ <strong>H</strong> - Toggle Help</div>
            <div>⌨️ <strong>Esc</strong> - Unlock Pointer</div>
          </div>
        </div>
      )}

      {/* Crosshair */}
      {!playerInVehicle && document.pointerLockElement && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none'
        }}>
          <div style={{
            width: '20px',
            height: '20px',
            border: '2px solid rgba(255,255,255,0.8)',
            borderRadius: '50%',
            position: 'relative'
          }}>
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '4px',
              height: '4px',
              background: 'rgba(255,255,255,0.9)',
              borderRadius: '50%'
            }} />
          </div>
        </div>
      )}

      {/* Loading/Click to start */}
      {!document.pointerLockElement && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0,0,0,0.8)',
          padding: '30px 50px',
          borderRadius: '12px',
          fontSize: '24px',
          textAlign: 'center',
          border: '3px solid #4a90e2',
          pointerEvents: 'all',
          cursor: 'pointer'
        }} onClick={() => {
          const canvas = document.querySelector('canvas')
          if (canvas) {
            canvas.requestPointerLock()
          }
        }}>
          <div style={{ marginBottom: '15px', fontSize: '32px' }}>🎮</div>
          <div>Click to Start Game</div>
          <div style={{ fontSize: '16px', marginTop: '15px', color: '#aaa' }}>
            Open World GTA-Style Game
          </div>
        </div>
      )}
    </div>
  )
}
