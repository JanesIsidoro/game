import { getFallbackQuestions } from '../data/fallbackQuestions.js'

const CATEGORIES_URL = 'https://the-trivia-api.com/v2/categories'
const QUESTIONS_URL = 'https://the-trivia-api.com/v2/questions'

// Used only if The Trivia API's category list can't be reached, so the topic
// picker never ends up empty.
const FALLBACK_CATEGORIES = [
  { id: 'general_knowledge', name: 'General Knowledge' },
  { id: 'science', name: 'Science' },
  { id: 'sport_and_leisure', name: 'Sport & Leisure' },
  { id: 'geography', name: 'Geography' },
  { id: 'history', name: 'History' },
]

let cachedCategories = null

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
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
    const response = await fetch(CATEGORIES_URL)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    const data = await response.json()
    const entries = Object.entries(data)
    if (entries.length === 0) throw new Error('empty category list')

    cachedCategories = entries.map(([name, aliases]) => {
      const slug = slugify(name)
      return { id: aliases.includes(slug) ? slug : aliases[0], name }
    })
    return cachedCategories
  } catch (error) {
    console.warn('[theTriviaApiService] category fetch failed, using fallback categories:', error.message)
    return FALLBACK_CATEGORIES
  }
}

function normalizeQuestion(raw, index) {
  const answers = shuffle([...raw.incorrectAnswers, raw.correctAnswer])
  return {
    id: `thetriviaapi-${raw.id ?? index}`,
    category: raw.category,
    difficulty: raw.difficulty,
    question: raw.question.text,
    answers,
    correctAnswer: raw.correctAnswer,
  }
}

// Unlike OpenTDB, The Trivia API accepts multiple categories and the full
// question count in a single request, so no request-splitting/delay dance is
// needed here.
export async function fetchQuestionsForSelection(totalAmount, difficulty, categoryIds = []) {
  const difficultyParam = difficulty && difficulty !== 'any' ? `&difficulties=${difficulty}` : ''
  const categoriesParam = categoryIds.length > 0 ? `&categories=${categoryIds.join(',')}` : ''

  try {
    const response = await fetch(`${QUESTIONS_URL}?limit=${totalAmount}${difficultyParam}${categoriesParam}`)

    if (!response.ok) {
      console.warn(`[theTriviaApiService] HTTP ${response.status}, using fallback questions`)
      return getFallbackQuestions(totalAmount, difficulty)
    }

    const results = await response.json()

    if (!Array.isArray(results) || results.length === 0) {
      console.warn('[theTriviaApiService] empty response, using fallback questions')
      return getFallbackQuestions(totalAmount, difficulty)
    }

    return shuffle(results.map(normalizeQuestion))
  } catch (error) {
    console.warn('[theTriviaApiService] fetch failed, using fallback questions:', error.message)
    return getFallbackQuestions(totalAmount, difficulty)
  }
}
