import { readFile, writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { getSupabaseClient } from './supabaseClient.js'
import { TEAM_ROSTER as SEED_TEAMS } from '../data/teams.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const TEAMS_DIR = path.join(__dirname, '../../data')
const TEAMS_PATH = path.join(TEAMS_DIR, 'teams.json')

const PALETTE = [
  '#00e5ff', '#ff2657', '#39ff88', '#7d8aa8',
  '#ffb800', '#b967ff', '#ff6b35', '#4d7cff', '#ff3d9a', '#00ffb3',
]

// Populated once by loadTeamRoster() at server startup, before the HTTP server
// starts listening — every other export below is a synchronous read of this,
// so callers throughout rooms.js/socketHandlers.js never need to become async.
let cache = null

function slugify(name) {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'team'
}

function uniqueId(base, existingIds) {
  if (!existingIds.has(base)) return base
  let suffix = 2
  while (existingIds.has(`${base}-${suffix}`)) suffix += 1
  return `${base}-${suffix}`
}

function pickNextColor(existingTeams) {
  const used = new Set(existingTeams.map((team) => team.color))
  return PALETTE.find((color) => !used.has(color)) ?? PALETTE[existingTeams.length % PALETTE.length]
}

async function readLocalTeams() {
  try {
    const raw = await readFile(TEAMS_PATH, 'utf-8')
    return JSON.parse(raw)
  } catch (err) {
    if (err.code === 'ENOENT') return null
    throw err
  }
}

async function writeLocalTeams(teams) {
  await mkdir(TEAMS_DIR, { recursive: true })
  await writeFile(TEAMS_PATH, JSON.stringify(teams, null, 2))
}

export async function loadTeamRoster() {
  const supabase = getSupabaseClient()

  if (!supabase) {
    let local = await readLocalTeams()
    if (!local) {
      local = SEED_TEAMS.map((team) => ({ ...team }))
      await writeLocalTeams(local)
    }
    cache = local
    return cache
  }

  const { data, error } = await supabase.from('teams').select('id, name, color').order('created_at')
  if (error) throw error

  if (!data.length) {
    const { error: seedError } = await supabase.from('teams').insert(SEED_TEAMS)
    if (seedError) throw seedError
    cache = SEED_TEAMS.map((team) => ({ ...team }))
  } else {
    cache = data
  }

  return cache
}

export function getTeamRoster() {
  if (!cache) throw new Error('teamsService: loadTeamRoster() must be awaited before use')
  return cache
}

export function getTeamRosterMap() {
  return Object.fromEntries(getTeamRoster().map((team) => [team.id, team]))
}

export function getTeam(teamId) {
  return getTeamRoster().find((team) => team.id === teamId)
}

export function isValidTeamId(teamId) {
  return Boolean(teamId) && getTeamRoster().some((team) => team.id === teamId)
}

export async function createTeam({ name }) {
  const trimmed = (name ?? '').trim()
  if (!trimmed) throw new Error('Team name is required.')
  if (trimmed.length > 24) throw new Error('Team name is too long.')

  const roster = getTeamRoster()
  const existing = roster.find((team) => team.name.toLowerCase() === trimmed.toLowerCase())
  // "Create" with an already-existing name just selects it — no duplicate-name error state.
  if (existing) return existing

  const id = uniqueId(slugify(trimmed), new Set(roster.map((team) => team.id)))
  const team = { id, name: trimmed, color: pickNextColor(roster) }

  const supabase = getSupabaseClient()
  if (!supabase) {
    cache.push(team)
    await writeLocalTeams(cache)
    return team
  }

  const { error } = await supabase.from('teams').insert(team)
  if (error) {
    if (error.code === '23505') {
      const { data } = await supabase.from('teams').select('id, name, color').ilike('name', trimmed).single()
      if (data) {
        if (!cache.some((t) => t.id === data.id)) cache.push(data)
        return data
      }
    }
    throw error
  }

  cache.push(team)
  return team
}
