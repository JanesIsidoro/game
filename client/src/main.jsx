import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { RoomSyncProvider } from './context/RoomSyncContext'
import { StreakProvider } from './context/StreakContext'
import { GameProvider } from './context/GameContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RoomSyncProvider>
      <StreakProvider>
        <GameProvider>
          <App />
        </GameProvider>
      </StreakProvider>
    </RoomSyncProvider>
  </StrictMode>,
)
