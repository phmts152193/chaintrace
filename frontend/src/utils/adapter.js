/**
 * ChainTrace AI Adapter
 * 
 * Accepts any CSV/ERP export — SAP, Oracle, Tally, Busy, or generic.
 * Detects column structure, normalises rows into standard transaction schema,
 * then sends to backend for AI classification.
 */

// Known column name patterns from real ERP exports
const COLUMN_PATTERNS = {
  supplier: [
    'vendor name', 'vendor', 'party name', 'party', 'supplier', 'supplier name',
    'creditor', 'payee', 'party ledger', 'ledger name', 'account name',
    'counterparty', 'company name', 'buyer', 'vendor / creditor'
  ],
  description: [
    'narration', 'description', 'item description', 'particulars', 'details',
    'material', 'material description', 'product', 'item', 'product name',
    'goods', 'service', 'category', 'line item', 'short text', 'material text'
  ],
  quantity: [
    'qty', 'quantity', 'units', 'nos', 'pieces', 'count', 'number', 'amount qty',
    'order qty', 'invoice qty', 'quantity ordered', 'received qty', 'billed qty'
  ],
  unit: [
    'unit', 'uom', 'unit of measure', 'measurement', 'base unit', 'purchase unit',
    'order unit', 'uom code', 'unit code'
  ],
  amount: [
    'amount', 'value', 'debit', 'net amount', 'invoice amount', 'total',
    'net value', 'gross amount', 'line total', 'extended amount', 'spend',
    'purchase value', 'po value', 'credit', 'debit amount', 'inv value'
  ],
  date: [
    'date', 'invoice date', 'bill date', 'voucher date', 'posting date',
    'document date', 'transaction date', 'entry date', 'po date', 'order date'
  ],
  currency: [
    'currency', 'curr', 'ccy', 'doc currency', 'document currency', 'local currency'
  ]
}

/**
 * Score how well a column header matches a field name
 */
function scoreMatch(header, patterns) {
  const h = header.toLowerCase().trim()
  for (const pattern of patterns) {
    if (h === pattern) return 1.0          // exact match
    if (h.includes(pattern)) return 0.85   // contains
    if (pattern.includes(h)) return 0.75   // partial
  }
  // word-level fuzzy
  const words = h.split(/[\s_/\\-]+/)
  for (const pattern of patterns) {
    const pWords = pattern.split(/[\s_/\\-]+/)
    const overlap = words.filter(w => pWords.some(p => p.includes(w) || w.includes(p)))
    if (overlap.length > 0) return 0.5 * (overlap.length / Math.max(words.length, pWords.length))
  }
  return 0
}

/**
 * Detect which column in headers maps to which standard field
 * Returns: { supplier: 'Party Name', description: 'Narration', ... }
 */
export function detectColumns(headers) {
  const mapping = {}
  const used = new Set()

  for (const [field, patterns] of Object.entries(COLUMN_PATTERNS)) {
    let bestScore = 0
    let bestCol = null

    for (const header of headers) {
      if (used.has(header)) continue
      const score = scoreMatch(header, patterns)
      if (score > bestScore) {
        bestScore = score
        bestCol = header
      }
    }

    if (bestCol && bestScore >= 0.5) {
      mapping[field] = { column: bestCol, confidence: bestScore }
      used.add(bestCol)
    }
  }

  return mapping
}

/**
 * Parse a currency string to a number
 * Handles: "1,23,456.78", "Rs 45,000", "$1,234", "1234.56 INR"
 */
function parseCurrency(val) {
  if (val === null || val === undefined) return 0
  const s = String(val).replace(/[^\d.,]/g, '').replace(/,/g, '')
  return parseFloat(s) || 0
}

/**
 * Parse a quantity string to a number
 */
function parseQuantity(val) {
  if (val === null || val === undefined) return 0
  const s = String(val).replace(/[^\d.]/g, '')
  return parseFloat(s) || 0
}

/**
 * Normalise raw CSV rows into the standard ChainTrace transaction schema
 */
export function normaliseRows(rows, mapping) {
  return rows
    .filter(row => {
      // Skip empty or header-like rows
      const vals = Object.values(row)
      return vals.some(v => v && String(v).trim().length > 0)
    })
    .map((row, idx) => {
      const get = field => {
        const m = mapping[field]
        return m ? (row[m.column] || row[Object.keys(row).find(k => k.toLowerCase() === m.column.toLowerCase())] || '') : ''
      }

      const qty = parseQuantity(get('quantity'))
      const amount = parseCurrency(get('amount'))

      return {
        row_index: idx + 1,
        supplier_name: String(get('supplier') || '').trim() || 'Unknown Supplier',
        description: String(get('description') || '').trim() || 'No description',
        quantity: qty,
        quantity_unit: String(get('unit') || '').trim().toLowerCase() || 'unknown',
        spend_inr: amount,
        transaction_date: String(get('date') || '').trim(),
        currency: String(get('currency') || 'INR').trim(),
        // These will be filled by AI classification
        scope: null,
        ghg_category: null,
        material_type: null,
        emission_factor: null,
        ef_unit: null,
        ef_source: null,
        co2e_tonnes: null,
        calculation_method: null,
        confidence: null,
      }
    })
    .filter(tx => tx.supplier_name !== 'Unknown Supplier' || tx.description !== 'No description')
}

/**
 * Validate the mapping quality
 * Returns warnings for missing critical fields
 */
export function validateMapping(mapping) {
  const warnings = []
  const required = ['supplier', 'description']
  const recommended = ['quantity', 'amount']

  for (const field of required) {
    if (!mapping[field]) {
      warnings.push({ level: 'error', field, message: `Could not detect "${field}" column — required for analysis` })
    }
  }
  for (const field of recommended) {
    if (!mapping[field]) {
      warnings.push({ level: 'warning', field, message: `"${field}" column not found — will use spend-based calculation (less accurate)` })
    }
  }

  return warnings
}

/**
 * Detect likely ERP type from column headers
 */
export function detectERPType(headers) {
  const h = headers.map(x => x.toLowerCase()).join(' ')

  if (h.includes('purchase order') || h.includes('purchasing document') || h.includes('material document')) return 'SAP'
  if (h.includes('narration') || h.includes('voucher') || h.includes('ledger name')) return 'Tally'
  if (h.includes('invoice') && h.includes('gl account')) return 'Oracle'
  if (h.includes('party') && h.includes('particulars')) return 'Busy'
  return 'Generic CSV'
}
