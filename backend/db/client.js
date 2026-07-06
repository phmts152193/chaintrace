const { Pool } = require('pg')

const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false })
  : null

module.exports = {
  connect: async () => {
    if (!pool) throw new Error('DATABASE_URL not configured')
    return pool.connect()
  },
  query: async (text, params) => {
    if (!pool) throw new Error('DATABASE_URL not configured')
    return pool.query(text, params)
  }
}
