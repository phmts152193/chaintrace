const express = require('express')
const router = express.Router()

/**
 * POST /api/reports/generate
 * Generates a structured report from analysed transaction data
 */
router.post('/generate', async (req, res) => {
  const { company, totals, transactions, formats = ['csrd', 'brsr', 'gri'] } = req.body
  if (!totals || !transactions) return res.status(400).json({ error: 'totals and transactions required' })

  const activityBased = transactions.filter(t => t.calculation_method === 'activity_based').length
  const spendBased = transactions.filter(t => t.calculation_method === 'spend_based').length
  const dataQualityPct = Math.round(activityBased / transactions.length * 100)

  const report = {
    generated_at: new Date().toISOString(),
    company: company || {},
    emission_summary: {
      scope1_tco2e: totals.scope1,
      scope2_tco2e: totals.scope2,
      scope3_tco2e: totals.scope3,
      total_tco2e: totals.total,
      scope3_percentage: Math.round(totals.scope3 / totals.total * 100),
    },
    methodology: {
      standard: 'GHG Protocol Corporate Value Chain (Scope 3) Standard',
      emission_factors: ['DEFRA 2024', 'IPCC AR6', 'India CEA Grid 2024 (0.82 kgCO₂e/kWh)'],
      gap_fill: 'GHG Protocol Appendix A spend-based intensity factors',
      activity_based_pct: dataQualityPct,
      spend_based_pct: 100 - dataQualityPct,
      total_transactions: transactions.length,
    },
    compliance: {
      csrd_esrs_e1: formats.includes('csrd'),
      sebi_brsr_core: formats.includes('brsr'),
      gri_305: formats.includes('gri'),
    },
    top_categories: Object.entries(
      transactions.reduce((acc, t) => {
        acc[t.material_type] = (acc[t.material_type] || 0) + (t.co2e_tonnes || 0)
        return acc
      }, {})
    ).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([cat, val]) => ({ category: cat, co2e: Math.round(val * 100) / 100 })),
    top_suppliers: Object.entries(
      transactions.reduce((acc, t) => {
        acc[t.supplier_name] = (acc[t.supplier_name] || 0) + (t.co2e_tonnes || 0)
        return acc
      }, {})
    ).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([sup, val]) => ({ supplier: sup, co2e: Math.round(val * 100) / 100 })),
  }

  res.json({ success: true, report })
})

module.exports = router
