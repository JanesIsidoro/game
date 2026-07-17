import he from 'he'

const { decode } = he
import { getFallbackQuestions } from '../data/fallbackQuestions.js'

const OPENTDB_URL = 'https://opentdb.com/api.php'
const OPENTDB_CATEGORIES_URL = 'https://opentdb.com/api_category.php'

// Used only if OpenTDB's category list can't be reached, so the topic picker
// never ends up empty.
const FALLBACK_CATEGORIES = [
  { id: 9, name: 'General Knowledge' },
  { id: 17, name: 'Science & Nature' },
  { id: 21, name: 'Sports' },
  { id: 22, name: 'Geography' },
  { id: 23, name: 'History' },
]

let cachedCategories = null

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export async function fetchCategories() {
  if (cachedCategories) return cachedCategories

  try {
    const response = await fetch(OPENTDB_CATEGORIES_URL)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    const data = await response.json()
    if (!Array.isArray(data.trivia_categories) || data.trivia_categories.length === 0) {
      throw new Error('empty category list')
    }

    cachedCategories = data.trivia_categories
    return cachedCategories
  } catch (error) {
    console.warn('[triviaService] OpenTDB category fetch failed, using fallback categories:', error.message)
    return FALLBACK_CATEGORIES
  }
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

export async function fetchQuestions(amount = 15, difficulty = 'any', categoryId = null) {
  const difficultyParam = difficulty && difficulty !== 'any' ? `&difficulty=${difficulty}` : ''
  const categoryParam = categoryId ? `&category=${categoryId}` : ''

  try {
    const response = await fetch(`${OPENTDB_URL}?amount=${amount}&type=multiple${difficultyParam}${categoryParam}`)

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

// OpenTDB rate-limits to one request per ~5s per IP; firing per-topic requests
// in parallel just makes every request past the first 429 and silently fall
// back, so they're issued one at a time with a gap between them instead.
const OPENTDB_REQUEST_GAP_MS = 5100

// OpenTDB only accepts one category per request, so when the host selects
// multiple topics we split the fixed total across them and merge the results.
export async function fetchQuestionsForSelection(totalAmount, difficulty, categoryIds = []) {
  if (!categoryIds || categoryIds.length === 0) {
    return fetchQuestions(totalAmount, difficulty)
  }

  const base = Math.floor(totalAmount / categoryIds.length)
  const remainder = totalAmount % categoryIds.length
  const amounts = categoryIds.map((_, index) => base + (index < remainder ? 1 : 0))

  const results = []
  for (let index = 0; index < categoryIds.length; index += 1) {
    if (index > 0) await delay(OPENTDB_REQUEST_GAP_MS)
    results.push(await fetchQuestions(amounts[index], difficulty, categoryIds[index]))
  }

  return shuffle(results.flat())
}
