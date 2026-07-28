import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import AnswerButton from './AnswerButton'
import { useGame } from '../../context/GameContext'

export default function QuestionCard() {
  const { currentQuestion, questionResults, submitAnswer, playerId } = useGame()
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false)

  useEffect(() => {
    setSelectedIndex(null)
    setShowCorrectAnswer(false)
  }, [currentQuestion?.index])

  const revealed = Boolean(questionResults && questionResults.index === currentQuestion.index)
  const myResult = revealed ? questionResults.results[playerId] : null
  const totalRespondents = revealed ? Object.keys(questionResults.results).length : 0

  useEffect(() => {
    if (!revealed) return
    const timer = setTimeout(() => setShowCorrectAnswer(true), 1200)
    return () => clearTimeout(timer)
  }, [revealed])

  function handleSelect(index) {
    if (revealed) return
    setSelectedIndex(index)
    submitAnswer(index)
  }

  return (
    <motion.div
      key={currentQuestion.index}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex w-full max-w-xl flex-col gap-5"
    >
      <div className="flex items-center justify-between text-xs uppercase tracking-widest text-cyber-muted">
        <span>
          Question {currentQuestion.index + 1} / {currentQuestion.totalQuestions}
        </span>
        <span>{currentQuestion.question.category}</span>
      </div>

      <h2 className="text-xl font-semibold leading-snug text-cyber-text">{currentQuestion.question.question}</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        {currentQuestion.question.answers.map((answer, index) => {
          let revealState = null
          if (showCorrectAnswer) {
            if (answer === questionResults.correctAnswer) revealState = 'correct'
            else if (index === myResult?.answerIndex) revealState = 'incorrect'
          }
          return (
            <AnswerButton
              key={answer}
              label={answer}
              index={index}
              selected={selectedIndex === index}
              disabled={revealed}
              revealState={revealState}
              count={revealed ? questionResults.optionCounts?.[index] : null}
              total={totalRespondents}
              onSelect={handleSelect}
            />
          )
        })}
      </div>

      {showCorrectAnswer && (
        <p className="text-center text-sm font-semibold uppercase tracking-wide text-cyber-cyan">
          {myResult?.correct ? `+${myResult.points} points` : 'No points this round'}
        </p>
      )}

      {revealed && questionResults.noAnswerCount > 0 && (
        <p className="text-center text-xs text-cyber-muted">
          {questionResults.noAnswerCount} player{questionResults.noAnswerCount === 1 ? '' : 's'} ran out of time
        </p>
      )}
    </motion.div>
  )
}
