import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { registerSocketHandlers } from './socketHandlers.js'

const PORT = process.env.PORT || 3001
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

const app = express()
app.use(cors({ origin: CLIENT_URL }))
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'sandfield-guardians-server' }))

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
  },
})

registerSocketHandlers(io)

httpServer.listen(PORT, () => {
  console.log(`Sandfield Guardians server listening on :${PORT} (client origin: ${CLIENT_URL})`)
})
