const express = require('express')
const router = express.Router()
const Anthropic = require('@anthropic-ai/sdk')
const { EMISSION_FACTORS, calculateEmissions } = require('../services/emissionFactors')
const db = require('../db/client')
const { v4: uuidv4 } = require('uuid')

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

/**
 * POST /api/classify
 * 
 * Accepts normalised transaction rows (from the adapter),
 * sends them to Claude API for GHG Protocol classification,
 * applies emission factor calculations, and returns enriched transactions.
 */
router.post('/', async (req, res) => {
  try {
    const { transactions, company_name, sector, company_id } = req.body

    if (!transactions || !Array.isArray(transactions) || transactions.length === 0) {
      return res.status(400).json({ error: 'transactions array is required and must not be empty' })
    }
    if (transactions.length > 500) {
      return res.status(400).json({ error: 'Maximum 500 transactions per request — split into batches' })
    }

    // ── BATCH AND CLASSIFY ───────────────────────────────────────────────────
    const BATCH_SIZE = 50
    const batches = []
    for (let i = 0; i < transactions.length; i += BATCH_SIZE) {
      batches.push(transactions.slice(i, i + BATCH_SIZE))
    }

    const classified = []
    for (const batch of batches) {
      const batchResult = await classifyBatch(batch, sector)
      classified.push(...batchResult)
    }

    // ── APPLY EMISSION CALCULATIONS ──────────────────────────────────────────
    const enriched = classified.map(tx => ({
      ...tx,
      ...calculateEmissions(tx)
    }))

    // ── PERSIST TO DATABASE (if configured) ──────────────────────────────────
    if (process.env.DATABASE_URL && company_id) {
      await persistTransactions(enriched, company_id, company_name)
    }

    res.json({
      success: true,
      transactions: enriched,
      meta: {
        total: enriched.length,
        ai_classified: enriched.filter(t => t.confidence >= 0.8).length,
        flagged_for_review: enriched.filter(t => t.confidence < 0.8).length,
        batches_processed: batches.length
      }
    })

  } catch (err) {
    console.error('Classification error:', err)
    // Return a graceful fallback instead of 500
    if (err.message.includes('API key') || err.message.includes('authentication')) {
      return res.status(503).json({
        error: 'AI service unavailable — check your ANTHROPIC_API_KEY in .env',
        fallback: true
      })
    }
    res.status(500).json({ error: err.message })
  }
})

/**
 * Classify a batch of transactions using Claude API
 */
async function classifyBatch(batch, sector) {
  const prompt = buildClassificationPrompt(batch, sector)

  let response
  try {
    response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: getSystemPrompt(),
      messages: [{ role: 'user', content: prompt }]
    })
  } catch (err) {
    console.error('Claude API error:', err.message)
    // Return keyword-classified fallback
    return batch.map(tx => clientFallbackClassify(tx))
  }

  // Parse JSON from Claude response
  try {
    const text = response.content[0].text
    const jsonMatch = text.match(/\[[\s\S]*\]/)
    if (!jsonMatch) throw new Error('No JSON array found in Claude response')
    const parsed = JSON.parse(jsonMatch[0])
    // Merge back with original transaction data
    return batch.map((tx, i) => ({
      ...tx,
      ...parsed[i],
      row_index: tx.row_index
    }))
  } catch (parseErr) {
    console.error('Failed to parse Claude response:', parseErr.message)
    return batch.map(tx => clientFallbackClassify(tx))
  }
}

/**
 * The expert system prompt for GHG Protocol classification
 */
function getSystemPrompt() {
  return `You are a GHG Protocol emissions classification expert specialising in Indian and Asian manufacturing supply chains.

Your job is to classify procurement transaction records into the correct GHG Protocol emission scope and category.

CLASSIFICATION RULES:
- Scope 1: Direct combustion of fuels (natural gas, diesel, LPG, coal, furnace oil) owned or controlled by the company
- Scope 2: Purchased electricity, steam, or heat from external providers (grid electricity, TNEB, MSEDCL, BESCOM, state electricity boards)
- Scope 3 Cat 1: Purchased goods and materials (steel, aluminium, copper, plastics, chemicals, paper, rubber, textiles, electronics)
- Scope 3 Cat 4: Upstream transportation and distribution (road freight, sea freight, air freight, rail freight of incoming materials)
- Scope 3 Cat 5: Waste generated in operations (landfill waste, recycling, incineration)
- Scope 3 Cat 6: Business travel (flights, train, hotel stays)
- Scope 3 Cat 9: Downstream transportation (shipping finished goods to customers)

INDIAN CONTEXT:
- "TNEB", "MSEDCL", "BESCOM", "TSSPDCL", "WBSEDCL", "UHBVN" = grid electricity (Scope 2)
- "GAIL", "IGL", "MGL" = natural gas (Scope 1 combustion)
- "Indian Oil", "HPCL", "BPCL", "IOC" = petroleum products (check description for diesel/petrol/LPG)
- "Tata Steel", "JSW Steel", "SAIL", "Essar" = steel (Scope 3 Cat 1)
- "Hindalco", "NALCO" = aluminium (Scope 3 Cat 1)
- "Sterlite", "Hindalco Copper" = copper (Scope 3 Cat 1)
- "Blue Dart", "DTDC", "FedEx" with "air" = air freight (Scope 3 Cat 4)
- "TCI", "VRL", "Gati" = road freight (Scope 3 Cat 4)
- "Maersk", "MSC", "Hapag", "Evergreen" = sea freight (Scope 3 Cat 4)

VALID MATERIAL TYPES (match exactly):
Steel / iron, Aluminium, Copper, Plastic / polymer, Paper / cardboard, Glass, Chemicals, Lubricants / oil, Textiles, Cement / concrete, Electronics, Rubber, Grid electricity, Steam, Natural gas, Diesel, LPG, Coal, Petrol / gasoline, Furnace oil, Road freight, Sea freight, Air freight, Rail freight, Business travel (air), Business travel (train), Business travel (car), Landfill waste, Recycled waste, Incinerated waste, Downstream road freight, Downstream sea freight

Return ONLY a valid JSON array with no explanation. Each object must have:
{
  "scope": 1 | 2 | 3,
  "ghg_category": null | "cat1" | "cat4" | "cat5" | "cat6" | "cat9",
  "category_name": "string",
  "material_type": "exact string from the valid list above",
  "confidence": 0.0 to 1.0
}`
}

/**
 * Build the classification prompt for a batch
 */
function buildClassificationPrompt(batch, sector) {
  const txList = batch.map((tx, i) => ({
    idx: i,
    supplier: tx.supplier_name,
    description: tx.description,
    quantity: tx.quantity,
    unit: tx.quantity_unit,
    spend_inr: tx.spend_inr
  }))

  return `Classify these ${batch.length} procurement transactions from a ${sector || 'manufacturing'} company in India.

Transactions:
${JSON.stringify(txList, null, 2)}

Return a JSON array with exactly ${batch.length} objects (one per transaction, in the same order).`
}

/**
 * Client-side keyword fallback when Claude API is unavailable
 */
function clientFallbackClassify(tx) {
  const text = (tx.supplier_name + ' ' + tx.description).toLowerCase()

  const rules = [
    { keywords: ['electricity', 'tneb', 'msedcl', 'bescom', 'grid', 'power board', 'state electricity'], material: 'Grid electricity', scope: 2, cat: null, catName: 'Purchased electricity' },
    { keywords: ['natural gas', 'png', 'gail', 'indraprastha gas', 'mahanagar gas', 'gas supply'], material: 'Natural gas', scope: 1, cat: null, catName: 'Stationary combustion' },
    { keywords: ['diesel', 'hsd', 'high speed diesel'], material: 'Diesel', scope: 1, cat: null, catName: 'Mobile/stationary combustion' },
    { keywords: ['lpg', 'liquefied petroleum', 'cooking gas'], material: 'LPG', scope: 1, cat: null, catName: 'Stationary combustion' },
    { keywords: ['steel', 'iron', 'coil', 'hr coil', 'cr sheet', 'tmt bar', 'tata steel', 'jsw', 'sail', 'essar steel'], material: 'Steel / iron', scope: 3, cat: 'cat1', catName: 'Purchased goods & services' },
    { keywords: ['aluminium', 'aluminum', 'hindalco', 'nalco'], material: 'Aluminium', scope: 3, cat: 'cat1', catName: 'Purchased goods & services' },
    { keywords: ['copper', 'sterlite', 'hindalco copper'], material: 'Copper', scope: 3, cat: 'cat1', catName: 'Purchased goods & services' },
    { keywords: ['sea freight', 'ocean freight', 'maersk', 'hapag', 'msc', 'evergreen', 'vessel', 'shipping line'], material: 'Sea freight', scope: 3, cat: 'cat4', catName: 'Upstream transportation' },
    { keywords: ['air freight', 'airway bill', 'air cargo', 'blue dart air', 'fedex air'], material: 'Air freight', scope: 3, cat: 'cat4', catName: 'Upstream transportation' },
    { keywords: ['road transport', 'truck', 'lorry', 'tci freight', 'vrl', 'gati', 'road freight', 'courier'], material: 'Road freight', scope: 3, cat: 'cat4', catName: 'Upstream transportation' },
    { keywords: ['railway', 'irctc', 'rail ticket', 'train travel'], material: 'Business travel (train)', scope: 3, cat: 'cat6', catName: 'Business travel' },
    { keywords: ['flight', 'airline', 'air travel', 'air india', 'indigo', 'aviation'], material: 'Business travel (air)', scope: 3, cat: 'cat6', catName: 'Business travel' },
    { keywords: ['waste', 'landfill', 'municipal waste', 'refuse disposal'], material: 'Landfill waste', scope: 3, cat: 'cat5', catName: 'Waste generated in operations' },
    { keywords: ['recycle', 'scrap', 'recycling'], material: 'Recycled waste', scope: 3, cat: 'cat5', catName: 'Waste generated in operations' },
    { keywords: ['plastic', 'polymer', 'hdpe', 'pvc', 'pp granule', 'abs', 'plastic granule'], material: 'Plastic / polymer', scope: 3, cat: 'cat1', catName: 'Purchased goods & services' },
    { keywords: ['paper', 'cardboard', 'carton', 'packaging', 'corrugated'], material: 'Paper / cardboard', scope: 3, cat: 'cat1', catName: 'Purchased goods & services' },
    { keywords: ['chemical', 'solvent', 'acid', 'alkali', 'reagent', 'basf'], material: 'Chemicals', scope: 3, cat: 'cat1', catName: 'Purchased goods & services' },
    { keywords: ['lubricant', 'oil', 'grease', 'coolant', 'castrol', 'mobil', 'servo'], material: 'Lubricants / oil', scope: 3, cat: 'cat1', catName: 'Purchased goods & services' },
    { keywords: ['rubber', 'gasket', 'seal', 'o-ring', 'elastomer'], material: 'Rubber', scope: 3, cat: 'cat1', catName: 'Purchased goods & services' },
    { keywords: ['textile', 'fabric', 'yarn', 'cloth', 'fibre', 'cotton'], material: 'Textiles', scope: 3, cat: 'cat1', catName: 'Purchased goods & services' },
    { keywords: ['cement', 'concrete', 'construction', 'building material'], material: 'Cement / concrete', scope: 3, cat: 'cat1', catName: 'Purchased goods & services' },
    { keywords: ['electronic', 'pcb', 'component', 'circuit board', 'semiconductor', 'ic chip'], material: 'Electronics', scope: 3, cat: 'cat1', catName: 'Purchased goods & services' },
  ]

  for (const rule of rules) {
    if (rule.keywords.some(k => text.includes(k))) {
      return { ...tx, material_type: rule.material, scope: rule.scope, ghg_category: rule.cat, category_name: rule.catName, confidence: 0.88 }
    }
  }

  // Default fallback
  return { ...tx, material_type: 'Chemicals', scope: 3, ghg_category: 'cat1', category_name: 'Purchased goods & services', confidence: 0.45 }
}

/**
 * Persist classified transactions to PostgreSQL
 */
async function persistTransactions(transactions, company_id, company_name) {
  const client = await db.connect()
  try {
    await client.query('BEGIN')
    for (const tx of transactions) {
      await client.query(`
        INSERT INTO transactions (
          id, company_id, supplier_name, description, quantity, quantity_unit,
          spend_inr, scope, ghg_category, material_type, emission_factor, ef_unit,
          ef_source, co2e_tonnes, calculation_method, data_quality, confidence
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
        ON CONFLICT (id) DO NOTHING
      `, [
        uuidv4(), company_id, tx.supplier_name, tx.description, tx.quantity,
        tx.quantity_unit, tx.spend_inr, tx.scope, tx.ghg_category, tx.material_type,
        tx.emission_factor, tx.ef_unit, tx.ef_source, tx.co2e_tonnes,
        tx.calculation_method, tx.data_quality, tx.confidence
      ])
    }
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('DB persist error:', err.message)
  } finally {
    client.release()
  }
}

module.exports = router
