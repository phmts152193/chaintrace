const EMISSION_FACTORS = {
  'Steel / iron':            { ef: 1.85,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Aluminium':               { ef: 8.24,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Copper':                  { ef: 2.50,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Plastic / polymer':       { ef: 3.14,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Paper / cardboard':       { ef: 0.82,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Glass':                   { ef: 0.86,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Chemicals':               { ef: 1.20,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Lubricants / oil':        { ef: 3.60,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Textiles':                { ef: 3.20,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Cement / concrete':       { ef: 0.90,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Electronics':             { ef: 5.10,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Rubber':                  { ef: 2.85,  unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Grid electricity':        { ef: 0.82,  unit: 'kgCO₂e/kWh',  source: 'India CEA 2024' },
  'Steam':                   { ef: 0.27,  unit: 'kgCO₂e/kWh',  source: 'DEFRA 2024' },
  'Natural gas':             { ef: 1.90,  unit: 'kgCO₂e/m³',   source: 'IPCC AR6' },
  'Diesel':                  { ef: 2.68,  unit: 'kgCO₂e/L',    source: 'IPCC AR6' },
  'LPG':                     { ef: 1.51,  unit: 'kgCO₂e/kg',   source: 'IPCC AR6' },
  'Coal':                    { ef: 2.42,  unit: 'kgCO₂e/kg',   source: 'IPCC AR6' },
  'Petrol / gasoline':       { ef: 2.31,  unit: 'kgCO₂e/L',    source: 'IPCC AR6' },
  'Furnace oil':             { ef: 3.18,  unit: 'kgCO₂e/L',    source: 'IPCC AR6' },
  'Road freight':            { ef: 0.107, unit: 'kgCO₂e/tkm',  source: 'DEFRA 2024' },
  'Sea freight':             { ef: 0.011, unit: 'kgCO₂e/tkm',  source: 'DEFRA 2024' },
  'Air freight':             { ef: 1.130, unit: 'kgCO₂e/tkm',  source: 'DEFRA 2024' },
  'Rail freight':            { ef: 0.028, unit: 'kgCO₂e/tkm',  source: 'DEFRA 2024' },
  'Business travel (air)':   { ef: 0.133, unit: 'kgCO₂e/km',   source: 'DEFRA 2024' },
  'Business travel (train)': { ef: 0.035, unit: 'kgCO₂e/km',   source: 'DEFRA 2024' },
  'Business travel (car)':   { ef: 0.170, unit: 'kgCO₂e/km',   source: 'DEFRA 2024' },
  'Landfill waste':          { ef: 0.580, unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Recycled waste':          { ef: 0.021, unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Incinerated waste':       { ef: 0.430, unit: 'kgCO₂e/kg',   source: 'DEFRA 2024' },
  'Downstream road freight': { ef: 0.107, unit: 'kgCO₂e/tkm',  source: 'DEFRA 2024' },
  'Downstream sea freight':  { ef: 0.011, unit: 'kgCO₂e/tkm',  source: 'DEFRA 2024' },
}

const SPEND_INTENSITY = {
  'Steel / iron': 0.45, 'Aluminium': 0.82, 'Copper': 0.58,
  'Plastic / polymer': 0.83, 'Chemicals': 0.62, 'Electronics': 0.41,
  'Textiles': 0.72, 'Road freight': 0.71, 'Air freight': 1.10,
  'default': 0.50,
}
const INR_TO_USD = 83.5

function calculateEmissions(transaction) {
  const { material_type, quantity, spend_inr } = transaction
  const ef = EMISSION_FACTORS[material_type]
  if (!ef) return { co2e_tonnes: 0, calculation_method: 'unknown', data_quality: 'none' }

  if (quantity && quantity > 0) {
    return {
      co2e_tonnes: Math.round((quantity * ef.ef / 1000) * 100) / 100,
      emission_factor: ef.ef, ef_unit: ef.unit, ef_source: ef.source,
      calculation_method: 'activity_based', data_quality: 'high'
    }
  }
  if (spend_inr && spend_inr > 0) {
    const intensity = SPEND_INTENSITY[material_type] || SPEND_INTENSITY['default']
    return {
      co2e_tonnes: Math.round((spend_inr / INR_TO_USD * intensity / 1000) * 100) / 100,
      emission_factor: intensity, ef_unit: 'kgCO₂e/USD', ef_source: 'GHG Protocol Appendix A',
      calculation_method: 'spend_based', data_quality: 'low'
    }
  }
  return { co2e_tonnes: 0, calculation_method: 'no_data', data_quality: 'none' }
}

module.exports = { EMISSION_FACTORS, calculateEmissions }
