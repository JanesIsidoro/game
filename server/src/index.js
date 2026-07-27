import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { registerSocketHandlers } from './socketHandlers.js'
import { loadTeamRoster } from './services/teamsService.js'
import { getDailyScoreboard } from './services/historyService.js'

const PORT = process.env.PORT || 3001
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const clientDistPath = path.resolve(__dirname, '../../client/dist')
const hasClientBuild = fs.existsSync(clientDistPath)

const app = express()
app.use(cors({ origin: CLIENT_URL }))
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'terra-guardians-server' }))

app.get('/api/scores', async (req, res) => {
  const { date } = req.query
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400).json({ error: 'A valid date query param (YYYY-MM-DD) is required' })
    return
  }

  try {
    res.json(await getDailyScoreboard(date))
  } catch (err) {
    console.error('Failed to load scoreboard', err)
    res.status(500).json({ error: 'Failed to load scoreboard' })
  }
})

if (hasClientBuild) {
  // Serves the Vite build so client + server can ship as one deploy (no CORS, one free host).
  app.use(express.static(clientDistPath))
}

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
  },
})

registerSocketHandlers(io)

if (hasClientBuild) {
  app.get('*', (_req, res) => res.sendFile(path.join(clientDistPath, 'index.html')))
}

await loadTeamRoster()

httpServer.listen(PORT, () => {
  console.log(`Terra Guardians server listening on :${PORT} (client origin: ${CLIENT_URL})`)
})
