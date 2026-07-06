/**
 * ChainTrace Emission Factor Database
 * Sources: DEFRA 2024, IPCC AR6, India CEA Grid 2024, GHG Protocol
 * 
 * Used by calculation engine to convert activity data → tCO₂e
 * Formula: Activity (qty × unit) × EF / 1000 = tCO₂e
 */

export const EMISSION_FACTORS = {
  // ── SCOPE 3 CATEGORY 1: Purchased goods & services ──────────────────
  'Steel / iron':       { ef: 1.85,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },
  'Aluminium':          { ef: 8.24,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },
  'Copper':             { ef: 2.50,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },
  'Plastic / polymer':  { ef: 3.14,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },
  'Paper / cardboard':  { ef: 0.82,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },
  'Glass':              { ef: 0.86,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },
  'Chemicals':          { ef: 1.20,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },
  'Lubricants / oil':   { ef: 3.60,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },
  'Textiles':           { ef: 3.20,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },
  'Cement / concrete':  { ef: 0.90,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },
  'Electronics':        { ef: 5.10,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },
  'Rubber':             { ef: 2.85,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat1', category_name: 'Purchased goods & services' },

  // ── SCOPE 2: Purchased energy ────────────────────────────────────────
  'Grid electricity':   { ef: 0.82,  unit: 'kgCO₂e/kWh',  source: 'India CEA 2024', scope: 2, category: null, category_name: 'Purchased electricity' },
  'Steam':              { ef: 0.27,  unit: 'kgCO₂e/kWh',  source: 'DEFRA 2024', scope: 2, category: null, category_name: 'Purchased heat/steam' },

  // ── SCOPE 1: Direct emissions ────────────────────────────────────────
  'Natural gas':        { ef: 1.90,  unit: 'kgCO₂e/m³',   source: 'IPCC AR6', scope: 1, category: null, category_name: 'Stationary combustion' },
  'Diesel':             { ef: 2.68,  unit: 'kgCO₂e/L',    source: 'IPCC AR6', scope: 1, category: null, category_name: 'Mobile/stationary combustion' },
  'LPG':                { ef: 1.51,  unit: 'kgCO₂e/kg',   source: 'IPCC AR6', scope: 1, category: null, category_name: 'Stationary combustion' },
  'Coal':               { ef: 2.42,  unit: 'kgCO₂e/kg',   source: 'IPCC AR6', scope: 1, category: null, category_name: 'Stationary combustion' },
  'Petrol / gasoline':  { ef: 2.31,  unit: 'kgCO₂e/L',    source: 'IPCC AR6', scope: 1, category: null, category_name: 'Mobile combustion' },
  'Furnace oil':        { ef: 3.18,  unit: 'kgCO₂e/L',    source: 'IPCC AR6', scope: 1, category: null, category_name: 'Stationary combustion' },

  // ── SCOPE 3 CATEGORY 4: Upstream transport ───────────────────────────
  'Road freight':       { ef: 0.107, unit: 'kgCO₂e/tkm',  source: 'DEFRA 2024', scope: 3, category: 'cat4', category_name: 'Upstream transportation' },
  'Sea freight':        { ef: 0.011, unit: 'kgCO₂e/tkm',  source: 'DEFRA 2024', scope: 3, category: 'cat4', category_name: 'Upstream transportation' },
  'Air freight':        { ef: 1.130, unit: 'kgCO₂e/tkm',  source: 'DEFRA 2024', scope: 3, category: 'cat4', category_name: 'Upstream transportation' },
  'Rail freight':       { ef: 0.028, unit: 'kgCO₂e/tkm',  source: 'DEFRA 2024', scope: 3, category: 'cat4', category_name: 'Upstream transportation' },

  // ── SCOPE 3 CATEGORY 5: Waste ────────────────────────────────────────
  'Landfill waste':     { ef: 0.580, unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat5', category_name: 'Waste generated in operations' },
  'Recycled waste':     { ef: 0.021, unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat5', category_name: 'Waste generated in operations' },
  'Incinerated waste':  { ef: 0.430, unit: 'kgCO₂e/kg',   source: 'DEFRA 2024', scope: 3, category: 'cat5', category_name: 'Waste generated in operations' },

  // ── SCOPE 3 CATEGORY 6: Business travel ─────────────────────────────
  'Business travel (air)':   { ef: 0.133, unit: 'kgCO₂e/km', source: 'DEFRA 2024', scope: 3, category: 'cat6', category_name: 'Business travel' },
  'Business travel (train)': { ef: 0.035, unit: 'kgCO₂e/km', source: 'DEFRA 2024', scope: 3, category: 'cat6', category_name: 'Business travel' },
  'Business travel (car)':   { ef: 0.170, unit: 'kgCO₂e/km', source: 'DEFRA 2024', scope: 3, category: 'cat6', category_name: 'Business travel' },

  // ── SCOPE 3 CATEGORY 9: Downstream transport ────────────────────────
  'Downstream road freight': { ef: 0.107, unit: 'kgCO₂e/tkm', source: 'DEFRA 2024', scope: 3, category: 'cat9', category_name: 'Downstream transportation' },
  'Downstream sea freight':  { ef: 0.011, unit: 'kgCO₂e/tkm', source: 'DEFRA 2024', scope: 3, category: 'cat9', category_name: 'Downstream transportation' },
}

/**
 * Spend-based intensity factors (GHG Protocol Appendix)
 * Used when quantity data is not available
 * Unit: kgCO₂e per USD spent
 */
export const SPEND_INTENSITY = {
  'Steel / iron':    0.45,
  'Aluminium':       0.82,
  'Copper':          0.58,
  'Plastic / polymer': 0.83,
  'Chemicals':       0.62,
  'Electronics':     0.41,
  'Textiles':        0.72,
  'Road freight':    0.71,
  'Air freight':     1.10,
  'default':         0.50,
}

export const INR_TO_USD = 83.5

/**
 * Calculate CO₂e for a classified transaction
 */
export function calculateEmissions(transaction) {
  const { material_type, quantity, quantity_unit, spend_inr } = transaction
  const ef = EMISSION_FACTORS[material_type]

  if (!ef) {
    return { co2e_tonnes: 0, method: 'unknown', quality: 'none' }
  }

  // Activity-based (preferred)
  if (quantity && quantity > 0) {
    const co2e = (quantity * ef.ef) / 1000
    return {
      co2e_tonnes: Math.round(co2e * 100) / 100,
      emission_factor: ef.ef,
      ef_unit: ef.unit,
      ef_source: ef.source,
      calculation_method: 'activity_based',
      data_quality: 'high',
      formula: `(${quantity} × ${ef.ef}) / 1000 = ${co2e.toFixed(2)} tCO₂e`
    }
  }

  // Spend-based fallback
  if (spend_inr && spend_inr > 0) {
    const spend_usd = spend_inr / INR_TO_USD
    const intensity = SPEND_INTENSITY[material_type] || SPEND_INTENSITY['default']
    const co2e = (spend_usd * intensity) / 1000
    return {
      co2e_tonnes: Math.round(co2e * 100) / 100,
      emission_factor: intensity,
      ef_unit: 'kgCO₂e/USD',
      ef_source: 'GHG Protocol Appendix A',
      calculation_method: 'spend_based',
      data_quality: 'low',
      formula: `($${spend_usd.toFixed(0)} × ${intensity}) / 1000 = ${co2e.toFixed(2)} tCO₂e`
    }
  }

  return { co2e_tonnes: 0, calculation_method: 'no_data', data_quality: 'none' }
}

/**
 * Aggregate transactions into scope totals
 */
export function aggregateByScope(transactions) {
  const result = { scope1: 0, scope2: 0, scope3: 0, total: 0, byCategory: {}, bySupplier: {} }

  for (const tx of transactions) {
    const co2 = tx.co2e_tonnes || 0
    if (tx.scope === 1) result.scope1 += co2
    else if (tx.scope === 2) result.scope2 += co2
    else result.scope3 += co2
    result.total += co2

    const cat = tx.material_type || 'Other'
    result.byCategory[cat] = (result.byCategory[cat] || 0) + co2

    const sup = tx.supplier_name || 'Unknown'
    result.bySupplier[sup] = (result.bySupplier[sup] || 0) + co2
  }

  result.scope1 = Math.round(result.scope1)
  result.scope2 = Math.round(result.scope2)
  result.scope3 = Math.round(result.scope3)
  result.total  = Math.round(result.total)

  return result
}
