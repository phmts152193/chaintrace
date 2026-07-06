const express = require('express')
const router = express.Router()

router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ChainTrace API',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    services: {
      anthropic: !!process.env.ANTHROPIC_API_KEY,
      database: !!process.env.DATABASE_URL,
    }
  })
})

module.exports = router
