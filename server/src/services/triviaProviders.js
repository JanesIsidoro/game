import * as opentdb from './triviaService.js'
import * as theTriviaApi from './theTriviaApiService.js'

export const DEFAULT_PROVIDER_ID = 'opentdb'

const PROVIDERS = {
  opentdb: {
    id: 'opentdb',
    label: 'Open Trivia DB',
    fetchCategories: opentdb.fetchCategories,
    fetchQuestionsForSelection: opentdb.fetchQuestionsForSelection,
  },
  thetriviaapi: {
    id: 'thetriviaapi',
    label: 'The Trivia API',
    fetchCategories: theTriviaApi.fetchCategories,
    fetchQuestionsForSelection: theTriviaApi.fetchQuestionsForSelection,
  },
}

export function listProviders() {
  return Object.values(PROVIDERS).map(({ id, label }) => ({ id, label }))
}

export function getProvider(id) {
  return PROVIDERS[id] ?? PROVIDERS[DEFAULT_PROVIDER_ID]
}
