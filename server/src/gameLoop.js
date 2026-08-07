import { getProvider, DEFAULT_PROVIDER_ID } from './services/triviaProviders.js'
import { pickRandomCountry } from './data/countries.js'
import {
  QUESTION_DURATION_MS,
  computeAnswerScore,
  computeDifficultyBreakdown,
  aggregateTeamDifficultyScores,
  determineWinner,
} from './services/scoringService.js'
import { serializeRoomState, sanitizeQuestionForClient, removeRoom, refreshTeamScores } from './rooms.js'
import { recordSessionResult } from './services/historyService.js'

const CUTSCENE_DURATION_MS = 7000
const RESULTS_DISPLAY_MS = 4000
const TOTAL_QUESTIONS = 15
// Used when the host doesn't pick a difficulty. One of 'easy', 'medium', 'hard'.
const DEFAULT_DIFFICULTY = 'easy'

// Per-room active setTimeout handles, kept out of the room object so it
// never accidentally gets serialized/broadcast to clients.
const roomTimers = new Map()

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function scheduleRoomTimer(roomId, fn, ms) {
  clearRoomTimer(roomId)
  const handle = setTimeout(fn, ms)
  roomTimers.set(roomId, handle)
}

function clearRoomTimer(roomId) {
  const existing = roomTimers.get(roomId)
  if (existing) clearTimeout(existing)
  roomTimers.delete(roomId)
}

export async function startCutscene(io, room, { difficulty, topics, provider } = {}) {
  const adapter = getProvider(provider ?? DEFAULT_PROVIDER_ID)
  room.screen = 'cutscene'
  room.country = pickRandomCountry()
  room.provider = adapter.id
  room.trivia = null
  io.to(room.roomId).emit('room:state', serializeRoomState(room))

  const [questions] = await Promise.all([
    adapter.fetchQuestionsForSelection(TOTAL_QUESTIONS, difficulty ?? DEFAULT_DIFFICULTY, topics ?? []),
    delay(CUTSCENE_DURATION_MS),
  ])

  // The room may have been torn down (all players left) while we awaited.
  if (!room || room.screen !== 'cutscene') return

  room.trivia = {
    questions,
    currentIndex: 0,
    questionStartedAt: null,
    questionDeadline: null,
    pendingAnswers: {},
  }

  startQuestion(io, room, 0)
}

export function startQuestion(io, room, index) {
  room.screen = 'trivia'
  room.trivia.currentIndex = index
  room.trivia.pendingAnswers = {}
  room.trivia.questionStartedAt = Date.now()
  room.trivia.questionDeadline = room.trivia.questionStartedAt + QUESTION_DURATION_MS

  const question = room.trivia.questions[index]

  io.to(room.roomId).emit('question:new', {
    index,
    totalQuestions: room.trivia.questions.length,
    question: sanitizeQuestionForClient(question),
    questionStartedAt: room.trivia.questionStartedAt,
    questionDeadline: room.trivia.questionDeadline,
  })
  io.to(room.roomId).emit('room:state', serializeRoomState(room))

  scheduleRoomTimer(room.roomId, () => finalizeQuestion(io, room), QUESTION_DURATION_MS)
}

export function recordAnswer(room, socketId, { questionIndex, answerIndex }) {
  if (!room.trivia || questionIndex !== room.trivia.currentIndex) return
  room.trivia.pendingAnswers[socketId] = { answerIndex, submittedAt: Date.now() }
}

function finalizeQuestion(io, room) {
  const { currentIndex, questions, questionStartedAt, pendingAnswers } = room.trivia
  const question = questions[currentIndex]
  const results = {}
  const optionCounts = new Array(question.answers.length).fill(0)
  let noAnswerCount = 0

  Object.values(room.players).forEach((player) => {
    const submission = pendingAnswers[player.id]
    const correct = Boolean(submission) && question.answers[submission.answerIndex] === question.correctAnswer
    const timeMs = submission ? submission.submittedAt - questionStartedAt : QUESTION_DURATION_MS
    const points = computeAnswerScore({ correct, timeMs })

    player.answers.push({
      questionIndex: currentIndex,
      answerIndex: submission?.answerIndex ?? null,
      correct,
      timeMs,
      points,
      difficulty: question.difficulty,
    })
    player.score += points

    results[player.id] = { answerIndex: submission?.answerIndex ?? null, correct, points }

    if (submission) {
      optionCounts[submission.answerIndex] += 1
    } else {
      noAnswerCount += 1
    }
  })

  refreshTeamScores(room)

  const resultsPayload = {
    index: currentIndex,
    correctAnswer: question.correctAnswer,
    results,
    optionCounts,
    noAnswerCount,
  }
  // Kept around (not just emitted) so a player who reconnects during the brief
  // results-pause window can be handed the same reveal instead of a blank screen.
  room.trivia.lastResults = resultsPayload

  io.to(room.roomId).emit('question:results', resultsPayload)
  io.to(room.roomId).emit('room:state', serializeRoomState(room))

  const nextIndex = currentIndex + 1
  scheduleRoomTimer(
    room.roomId,
    () => {
      if (nextIndex < questions.length) {
        startQuestion(io, room, nextIndex)
      } else {
        startPodium(io, room)
      }
    },
    RESULTS_DISPLAY_MS,
  )
}

function startPodium(io, room) {
  room.screen = 'podium'
  const result = determineWinner(room.players, room.teamScores)
  const playerDifficultyScores = computeDifficultyBreakdown(room.players)
  const teamDifficultyScores = aggregateTeamDifficultyScores(room.players, playerDifficultyScores)

  const podiumPayload = {
    players: room.players,
    teams: room.teams,
    teamScores: result.teamScores,
    winningTeamId: result.winningTeamId,
    sessionWon: result.sessionWon,
    topPlayerId: result.topPlayerId,
    country: room.country,
    playerDifficultyScores,
    teamDifficultyScores,
  }
  // The podium screen has no timer, so a player can sit on it for a while —
  // kept around so a reconnect can replay it instead of dropping to landing.
  room.lastPodium = podiumPayload

  io.to(room.roomId).emit('game:podium', podiumPayload)
  io.to(room.roomId).emit('room:state', serializeRoomState(room))
  clearRoomTimer(room.roomId)

  recordSessionResult({
    roomId: room.roomId,
    country: room.country,
    sessionWon: result.sessionWon,
    teams: room.teams,
    teamScores: result.teamScores,
    players: room.players,
    playerDifficultyScores,
    teamDifficultyScores,
  }).catch((err) => console.error(`[history] failed to persist session ${room.roomId}`, err))
}

export function teardownRoom(roomId) {
  clearRoomTimer(roomId)
  removeRoom(roomId)
}
