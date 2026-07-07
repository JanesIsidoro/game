import QuestionCard from './QuestionCard'
import QuestionTimer from './QuestionTimer'
import LiveScoreSidebar from './LiveScoreSidebar'
import { useGame } from '../../context/GameContext'

export default function TriviaScreen() {
  const { currentQuestion, roomState } = useGame()

  if (!currentQuestion) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm uppercase tracking-widest text-cyber-muted">
        Standing by for next transmission...
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 py-8 lg:flex-row">
      <div className="flex flex-1 flex-col items-center gap-6">
        <div className="w-full max-w-xl">
          <QuestionTimer deadline={currentQuestion.questionDeadline} />
        </div>
        <QuestionCard />
      </div>
      <div className="w-full lg:w-64">
        <LiveScoreSidebar players={roomState?.players ?? {}} />
      </div>
    </div>
  )
}
