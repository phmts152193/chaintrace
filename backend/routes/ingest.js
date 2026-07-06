const express = require('express')
const multer = require('multer')
const { parse } = require('csv-parse/sync')
const router = express.Router()

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } })

/**
 * POST /api/ingest/upload
 * Accepts a CSV file, parses it, and returns headers + rows
 */
router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' })

  try {
    const content = req.file.buffer.toString('utf8')
    const records = parse(content, {
      columns: true, skip_empty_lines: true, trim: true,
      skip_records_with_error: true, relax_quotes: true
    })
    const headers = records.length > 0 ? Object.keys(records[0]) : []
    res.json({ success: true, headers, rows: records, row_count: records.length, file_name: req.file.originalname })
  } catch (err) {
    res.status(422).json({ error: 'Could not parse CSV: ' + err.message })
  }
})

module.exports = router
