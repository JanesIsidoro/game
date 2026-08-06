import { useGame } from './context/GameContext'
import CyberBackground from './components/layout/CyberBackground'
import ScreenTransition from './components/layout/ScreenTransition'
import LandingScreen from './components/landing/LandingScreen'
import ReconnectingScreen from './components/landing/ReconnectingScreen'
import LobbyScreen from './components/lobby/LobbyScreen'
import CutsceneScreen from './components/cutscene/CutsceneScreen'
import TriviaScreen from './components/trivia/TriviaScreen'
import PodiumScreen from './components/podium/PodiumScreen'
import StreakRevealScreen from './components/streak/StreakRevealScreen'
import ScoresScreen from './components/scores/ScoresScreen'

const SCREENS = {
  landing: LandingScreen,
  reconnecting: ReconnectingScreen,
  lobby: LobbyScreen,
  cutscene: CutsceneScreen,
  trivia: TriviaScreen,
  podium: PodiumScreen,
  streak_reveal: StreakRevealScreen,
}

export default function App() {
  const { screen, viewScores } = useGame()
  const ScreenComponent = viewScores ? ScoresScreen : (SCREENS[screen] ?? LandingScreen)

  return (
    <CyberBackground>
      <ScreenTransition screenKey={viewScores ? 'scores' : screen}>
        <ScreenComponent />
      </ScreenTransition>
    </CyberBackground>
  )
}
