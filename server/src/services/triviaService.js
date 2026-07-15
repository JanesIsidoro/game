import he from 'he'

const { decode } = he
import { getFallbackQuestions } from '../data/fallbackQuestions.js'

const OPENTDB_URL = 'https://opentdb.com/api.php'

function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function normalizeQuestion(raw, index) {
  const answers = shuffle([...raw.incorrect_answers, raw.correct_answer].map(decode))
  return {
    id: `opentdb-${index}`,
    category: decode(raw.category),
    difficulty: raw.difficulty,
    question: decode(raw.question),
    answers,
    correctAnswer: decode(raw.correct_answer),
  }
}

export async function fetchQuestions(amount = 15, difficulty = 'any') {
  const difficultyParam = difficulty && difficulty !== 'any' ? `&difficulty=${difficulty}` : ''

  try {
    const response = await fetch(`${OPENTDB_URL}?amount=${amount}&type=multiple${difficultyParam}`)

    if (!response.ok) {
      console.warn(`[triviaService] OpenTDB HTTP ${response.status}, using fallback questions`)
      return getFallbackQuestions(amount, difficulty)
    }

    const data = await response.json()

    if (data.response_code !== 0 || !Array.isArray(data.results) || data.results.length === 0) {
      console.warn(`[triviaService] OpenTDB response_code=${data.response_code}, using fallback questions`)
      return getFallbackQuestions(amount, difficulty)
    }

    return data.results.map(normalizeQuestion)
  } catch (error) {
    console.warn('[triviaService] OpenTDB fetch failed, using fallback questions:', error.message)
    return getFallbackQuestions(amount, difficulty)
  }
}
