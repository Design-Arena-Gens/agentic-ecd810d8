'use client'

import dynamic from 'next/dynamic'

const Game = dynamic(() => import('@/components/Game'), {
  ssr: false,
  loading: () => (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      background: '#000',
      color: '#fff',
      fontSize: '24px'
    }}>
      Loading Open World Game...
    </div>
  )
})

export default function Home() {
  return <Game />
}
