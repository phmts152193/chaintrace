require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')

const classifyRouter = require('./routes/classify')
const reportsRouter  = require('./routes/reports')
const ingestRouter   = require('./routes/ingest')
const healthRouter   = require('./routes/health')

const app = express()
const PORT = process.env.PORT || 3001

// ── SECURITY ─────────────────────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }))
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}))
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: 'Too many requests — please try again later' }
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// ── ROUTES ────────────────────────────────────────────────────────────────────
app.use('/api/health',   healthRouter)
app.use('/api/classify', classifyRouter)
app.use('/api/reports',  reportsRouter)
app.use('/api/ingest',   ingestRouter)

// ── ERROR HANDLER ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  })
})

app.listen(PORT, () => {
  console.log(`\nChainTrace API running at http://localhost:${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log(`Anthropic API: ${process.env.ANTHROPIC_API_KEY ? '✓ configured' : '✗ missing — set ANTHROPIC_API_KEY in .env'}`)
  console.log(`Database: ${process.env.DATABASE_URL ? '✓ configured' : '✗ missing — set DATABASE_URL in .env'}\n`)
})

module.exports = app
