import { useGame } from './context/GameContext'
import CyberBackground from './components/layout/CyberBackground'
import ScreenTransition from './components/layout/ScreenTransition'
import ScoreboardBar from './components/layout/ScoreboardBar'
import LandingScreen from './components/landing/LandingScreen'
import LobbyScreen from './components/lobby/LobbyScreen'
import CutsceneScreen from './components/cutscene/CutsceneScreen'
import TriviaScreen from './components/trivia/TriviaScreen'
import PodiumScreen from './components/podium/PodiumScreen'
import StreakRevealScreen from './components/streak/StreakRevealScreen'
import ScoresScreen from './components/scores/ScoresScreen'

const SCREENS = {
  landing: LandingScreen,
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
      <ScoreboardBar />
      <ScreenTransition screenKey={viewScores ? 'scores' : screen}>
        <ScreenComponent />
      </ScreenTransition>
    </CyberBackground>
  )
}
