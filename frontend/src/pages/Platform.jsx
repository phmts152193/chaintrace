import React, { useState, useRef, useEffect } from 'react'
import Papa from 'papaparse'
import { useDropzone } from 'react-dropzone'
import { Doughnut, Bar, Line } from 'react-chartjs-2'
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, Filler
} from 'chart.js'
import { detectColumns, normaliseRows, validateMapping, detectERPType } from '../utils/adapter.js'
import { calculateEmissions, aggregateByScope, EMISSION_FACTORS } from '../utils/emissionFactors.js'
import { useToast } from '../components/Toast.jsx'
import axios from 'axios'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Filler)

const SAMPLE_DATA = [
  { supplier_name: 'Tata Steel Ltd',         description: 'HR Coil 5mm',               material_type: 'Steel / iron',           quantity: 120000, quantity_unit: 'kg',  spend_inr: 5400000, scope: 3 },
  { supplier_name: 'State Electricity Board', description: 'Grid Electricity April',     material_type: 'Grid electricity',       quantity: 420000, quantity_unit: 'kwh', spend_inr: 2940000, scope: 2 },
  { supplier_name: 'National Gas Company',    description: 'Natural Gas Furnace',        material_type: 'Natural gas',            quantity: 62000,  quantity_unit: 'm3',  spend_inr: 1488000, scope: 1 },
  { supplier_name: 'State Electricity Board', description: 'Grid Electricity May',       material_type: 'Grid electricity',       quantity: 380000, quantity_unit: 'kwh', spend_inr: 2660000, scope: 2 },
  { supplier_name: 'Aluminium Corp India',    description: 'Aluminium Sheet 3mm',        material_type: 'Aluminium',              quantity: 8500,   quantity_unit: 'kg',  spend_inr: 2295000, scope: 3 },
  { supplier_name: 'Global Shipping Lines',   description: 'Sea Freight Hamburg',        material_type: 'Sea freight',            quantity: 48000,  quantity_unit: 'tkm', spend_inr: 720000,  scope: 3 },
  { supplier_name: 'Fuel Supplier India',     description: 'Diesel Fleet Vehicles',      material_type: 'Diesel',                 quantity: 12000,  quantity_unit: 'l',   spend_inr: 1080000, scope: 1 },
  { supplier_name: 'Paper Products Co',       description: 'Cardboard Packaging',        material_type: 'Paper / cardboard',      quantity: 8400,   quantity_unit: 'kg',  spend_inr: 252000,  scope: 3 },
  { supplier_name: 'Lubricants Supplier',     description: 'Lubricants CNC Machines',    material_type: 'Lubricants / oil',       quantity: 2400,   quantity_unit: 'kg',  spend_inr: 480000,  scope: 3 },
  { supplier_name: 'Express Couriers',        description: 'Domestic Air Freight',       material_type: 'Air freight',            quantity: 800,    quantity_unit: 'tkm', spend_inr: 480000,  scope: 3 },
  { supplier_name: 'Municipal Corporation',   description: 'Waste Disposal Q1',          material_type: 'Landfill waste',         quantity: 48000,  quantity_unit: 'kg',  spend_inr: 96000,   scope: 3 },
  { supplier_name: 'State Electricity Board', description: 'Grid Electricity June',      material_type: 'Grid electricity',       quantity: 395000, quantity_unit: 'kwh', spend_inr: 2765000, scope: 2 },
  { supplier_name: 'Steel Mills Ltd',         description: 'Cold Rolled Sheet',          material_type: 'Steel / iron',           quantity: 45000,  quantity_unit: 'kg',  spend_inr: 2025000, scope: 3 },
  { supplier_name: 'Gas Authority India',     description: 'LPG Canteen Operations',     material_type: 'LPG',                    quantity: 3600,   quantity_unit: 'kg',  spend_inr: 216000,  scope: 1 },
  { supplier_name: 'State Electricity Board', description: 'Grid Electricity July',      material_type: 'Grid electricity',       quantity: 410000, quantity_unit: 'kwh', spend_inr: 2870000, scope: 2 },
  { supplier_name: 'Copper Industries',       description: 'Copper Wire 2.5mm',          material_type: 'Copper',                 quantity: 3200,   quantity_unit: 'kg',  spend_inr: 2240000, scope: 3 },
  { supplier_name: 'National Gas Company',    description: 'Natural Gas Boiler',         material_type: 'Natural gas',            quantity: 28000,  quantity_unit: 'm3',  spend_inr: 672000,  scope: 1 },
  { supplier_name: 'Logistics Provider',      description: 'Road Transport Q1',          material_type: 'Road freight',           quantity: 85000,  quantity_unit: 'tkm', spend_inr: 680000,  scope: 3 },
  { supplier_name: 'Chemical Suppliers',      description: 'Process Chemicals',          material_type: 'Chemicals',              quantity: 5600,   quantity_unit: 'kg',  spend_inr: 840000,  scope: 3 },
  { supplier_name: 'State Electricity Board', description: 'Grid Electricity August',    material_type: 'Grid electricity',       quantity: 388000, quantity_unit: 'kwh', spend_inr: 2716000, scope: 2 },
  { supplier_name: 'Polymer Industries',      description: 'HDPE Granules',              material_type: 'Plastic / polymer',      quantity: 4200,   quantity_unit: 'kg',  spend_inr: 1260000, scope: 3 },
  { supplier_name: 'National Railways',       description: 'Business Travel Mumbai',     material_type: 'Business travel (train)',quantity: 2800,   quantity_unit: 'km',  spend_inr: 28000,   scope: 3 },
  { supplier_name: 'Steel Mills Ltd',         description: 'Steel Angles Beams',         material_type: 'Steel / iron',           quantity: 18000,  quantity_unit: 'kg',  spend_inr: 810000,  scope: 3 },
  { supplier_name: 'State Electricity Board', description: 'Grid Electricity September', material_type: 'Grid electricity',       quantity: 402000, quantity_unit: 'kwh', spend_inr: 2814000, scope: 2 },
  { supplier_name: 'Ocean Freight Services',  description: 'Sea Freight Rotterdam',      material_type: 'Sea freight',            quantity: 62000,  quantity_unit: 'tkm', spend_inr: 930000,  scope: 3 },
  { supplier_name: 'Fuel Supplier India',     description: 'Diesel Generators',          material_type: 'Diesel',                 quantity: 8000,   quantity_unit: 'l',   spend_inr: 720000,  scope: 1 },
  { supplier_name: 'Recycling Company',       description: 'Scrap Metal Recycling',      material_type: 'Recycled waste',         quantity: 12000,  quantity_unit: 'kg',  spend_inr: 60000,   scope: 3 },
  { supplier_name: 'Construction Materials',  description: 'Building Construction',      material_type: 'Cement / concrete',      quantity: 2800,   quantity_unit: 'kg',  spend_inr: 420000,  scope: 3 },
  { supplier_name: 'State Electricity Board', description: 'Grid Electricity October',   material_type: 'Grid electricity',       quantity: 375000, quantity_unit: 'kwh', spend_inr: 2625000, scope: 2 },
  { supplier_name: 'Aviation Services',       description: 'Business Travel Frankfurt',  material_type: 'Business travel (air)',  quantity: 12400,  quantity_unit: 'km',  spend_inr: 185000,  scope: 3 },
]

const OFFSET_PROJECTS = [
  { id: 'r1', name: 'Forest Conservation Reserve', location: 'South India', emoji: '🌲', price: 8,  standard: 'Gold Standard' },
  { id: 'r2', name: 'Utility Solar Farm',          location: 'North India',  emoji: '☀️', price: 6,  standard: 'BEE India' },
  { id: 'r3', name: 'Coastal Wind Energy',          location: 'South India', emoji: '💨', price: 5,  standard: 'BEE India' },
  { id: 'r4', name: 'Clean Cookstoves Programme',   location: 'West India',  emoji: '🏠', price: 7,  standard: 'Gold Standard' },
  { id: 'r5', name: 'Mangrove Restoration',         location: 'Coastal India',emoji: '🌊',price: 12, standard: 'Verra VCS' },
  { id: 'r6', name: 'Agricultural Biochar',         location: 'North India',  emoji: '🌾', price: 15, standard: 'Verra VCS' },
  { id: 'r7', name: 'Grassland Conservation',       location: 'East Africa',  emoji: '🦁', price: 10, standard: 'Gold Standard' },
  { id: 'r8', name: 'Primary Forest REDD+',         location: 'South America',emoji: '🌳', price: 18, standard: 'Verra VCS' },
]

const REDUCTION_RECS = [
  { icon: '🚢', title: 'Switch air freight to sea freight',       scope: 'S3 Cat 4', impact: 71,  cost: 0.8, effort: 'Low',    time: 'Immediate', detail: 'Air freight emits 103× more CO₂ per tonne-km than sea. Switching saves 71 tCO₂e annually at lower cost.' },
  { icon: '☀️', title: 'Install rooftop solar — 30% coverage',   scope: 'S2',       impact: 62,  cost: 0.4, effort: 'Medium', time: '6 months',  detail: 'Solar covering 30% of electricity demand reduces Scope 2 by 62 tCO₂e and reduces electricity bills significantly.' },
  { icon: '🏗️', title: 'Switch to low-carbon steel supplier',    scope: 'S3 Cat 1', impact: 44,  cost: 0.2, effort: 'Medium', time: '3 months',  detail: 'Low-carbon green steel has EF of 0.89 vs 1.85 kgCO₂e/kg — saves 44 tCO₂e on steel purchases annually.' },
  { icon: '🚛', title: 'Consolidate domestic road logistics',     scope: 'S3 Cat 4', impact: 27,  cost: 0.6, effort: 'Low',    time: '1 month',   detail: 'Consolidating deliveries and using BS-VI compliant vehicles reduces road freight emissions by 32%.' },
  { icon: '🔥', title: 'Switch furnace from LPG to PNG',         scope: 'S1',       impact: 18,  cost: 0.3, effort: 'Low',    time: '2 months',  detail: 'Piped natural gas is cheaper per unit and produces fewer emissions than LPG for industrial heating.' },
  { icon: '♻️', title: 'Implement zero-waste recycling programme',scope: 'S3 Cat 5', impact: 14,  cost: 0.1, effort: 'Low',    time: '1 month',   detail: 'Increasing recycling rate to 80% diverts 14 tCO₂e from landfill — partner with a certified recycler.' },
]

const fmt = n => (n || 0).toLocaleString('en-IN', { maximumFractionDigits: 1 })

export default function Platform() {
  const toast = useToast()
  const [tab, setTab] = useState('measure')
  const [step, setStep] = useState('upload') // upload | mapping | results
  const [file, setFile] = useState(null)
  const [rawRows, setRawRows] = useState([])
  const [headers, setHeaders] = useState([])
  const [mapping, setMapping] = useState({})
  const [erpType, setErpType] = useState('')
  const [warnings, setWarnings] = useState([])
  const [transactions, setTransactions] = useState([])
  const [totals, setTotals] = useState(null)
  const [analysing, setAnalysing] = useState(false)
  const [company, setCompany] = useState({ name: '', sector: 'auto', year: 'FY 2024–25', buyer: '' })
  const [selectedOffsets, setSelectedOffsets] = useState({})
  const [offsetQty, setOffsetQty] = useState('')
  const [pilotForm, setPilotForm] = useState({ name: '', email: '', company: '' })
  const [pilotSending, setPilotSending] = useState(false)

  // ── FILE PROCESSING ────────────────────────────────────────────────────
  const onDrop = (files) => {
    const f = files[0]
    if (!f) return
    setFile(f)
    Papa.parse(f, {
      header: true, skipEmptyLines: true,
      complete: (result) => {
        const hdrs = result.meta.fields || []
        const detected = detectColumns(hdrs)
        const erp = detectERPType(hdrs)
        const warns = validateMapping(detected)
        setHeaders(hdrs)
        setMapping(detected)
        setErpType(erp)
        setWarnings(warns)
        setRawRows(result.data)
        setStep('mapping')
        toast(`✓ ${f.name} loaded — ${result.data.length} rows detected · ${erp} format`)
      },
      error: () => toast('⚠ Could not parse file — ensure it is a valid CSV')
    })
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.xls', '.xlsx'] }, maxFiles: 1
  })

  const loadSample = () => {
    const enriched = SAMPLE_DATA.map((tx, i) => {
      const calc = calculateEmissions(tx)
      return { ...tx, row_index: i + 1, transaction_date: '', currency: 'INR', confidence: 0.97, ...calc }
    })
    setTransactions(enriched)
    setTotals(aggregateByScope(enriched))
    setStep('results')
    setFile({ name: 'sample_manufacturer_procurement_FY2425.csv' })
    toast('✓ Sample data loaded — 30 transactions classified across all scopes')
  }

  // ── AI ANALYSIS ────────────────────────────────────────────────────────
  const runAnalysis = async () => {
    if (!rawRows.length) { toast('⚠ No data to analyse'); return }
    setAnalysing(true)
    try {
      const normalised = normaliseRows(rawRows, mapping)
      // Send to backend for AI classification
      const res = await axios.post('/api/classify', {
        transactions: normalised,
        company_name: company.name || 'Your Company',
        sector: company.sector,
      })
      const classified = res.data.transactions
      // Apply emission calculations on classified data
      const withCalc = classified.map(tx => ({ ...tx, ...calculateEmissions(tx) }))
      setTransactions(withCalc)
      setTotals(aggregateByScope(withCalc))
      setStep('results')
      toast(`✓ Analysis complete — ${withCalc.length} transactions processed`)
    } catch (err) {
      // Fallback: classify client-side using keyword matching
      const normalised = normaliseRows(rawRows, mapping)
      const clientClassified = normalised.map(tx => clientSideClassify(tx))
      const withCalc = clientClassified.map(tx => ({ ...tx, ...calculateEmissions(tx) }))
      setTransactions(withCalc)
      setTotals(aggregateByScope(withCalc))
      setStep('results')
      toast('✓ Analysis complete (offline mode) — ' + withCalc.length + ' transactions processed')
    } finally {
      setAnalysing(false)
    }
  }

  // Client-side fallback classifier using keyword matching
  const clientSideClassify = (tx) => {
    const text = (tx.supplier_name + ' ' + tx.description).toLowerCase()
    const efKeys = Object.keys(EMISSION_FACTORS)

    // Score each emission factor type against the transaction text
    let bestMatch = null, bestScore = 0
    for (const key of efKeys) {
      const words = key.toLowerCase().split(/[\/\s]+/)
      const score = words.filter(w => text.includes(w)).length / words.length
      if (score > bestScore) { bestScore = score; bestMatch = key }
    }

    // Specific keyword overrides for common Indian suppliers
    const overrides = [
      { keywords: ['electricity', 'tneb', 'msedcl', 'bescom', 'grid', 'power', 'electric'], type: 'Grid electricity' },
      { keywords: ['steel', 'iron', 'coil', 'sheet', 'hr coil', 'cr sheet', 'tmt'], type: 'Steel / iron' },
      { keywords: ['diesel', 'hsd', 'high speed diesel'], type: 'Diesel' },
      { keywords: ['natural gas', 'png', 'cng', 'lng', 'gas'], type: 'Natural gas' },
      { keywords: ['lpg', 'liquefied petroleum'], type: 'LPG' },
      { keywords: ['aluminium', 'aluminum'], type: 'Aluminium' },
      { keywords: ['copper'], type: 'Copper' },
      { keywords: ['sea freight', 'ocean freight', 'maersk', 'hapag', 'evergreen', 'vessel'], type: 'Sea freight' },
      { keywords: ['air freight', 'airway', 'cargo'], type: 'Air freight' },
      { keywords: ['road transport', 'truck', 'lorry', 'courier', 'logistics road'], type: 'Road freight' },
      { keywords: ['flight', 'airline', 'air travel', 'aviation'], type: 'Business travel (air)' },
      { keywords: ['train', 'railway', 'irctc', 'rail travel'], type: 'Business travel (train)' },
      { keywords: ['waste', 'landfill', 'disposal'], type: 'Landfill waste' },
      { keywords: ['recycle', 'scrap', 'recycling'], type: 'Recycled waste' },
      { keywords: ['paper', 'cardboard', 'packaging', 'carton'], type: 'Paper / cardboard' },
      { keywords: ['chemical', 'solvent', 'acid', 'reagent'], type: 'Chemicals' },
      { keywords: ['lubricant', 'oil', 'grease', 'coolant', 'castrol'], type: 'Lubricants / oil' },
      { keywords: ['plastic', 'polymer', 'hdpe', 'pvc', 'pp', 'abs', 'granules'], type: 'Plastic / polymer' },
      { keywords: ['rubber', 'elastomer', 'seal', 'gasket'], type: 'Rubber' },
      { keywords: ['textile', 'fabric', 'yarn', 'cloth'], type: 'Textiles' },
      { keywords: ['cement', 'concrete', 'construction', 'building material'], type: 'Cement / concrete' },
    ]

    for (const { keywords, type } of overrides) {
      if (keywords.some(k => text.includes(k))) {
        bestMatch = type
        bestScore = 0.95
        break
      }
    }

    const ef = EMISSION_FACTORS[bestMatch] || EMISSION_FACTORS['Chemicals']
    return {
      ...tx,
      material_type: bestMatch || 'Chemicals',
      scope: ef.scope,
      ghg_category: ef.category,
      category_name: ef.category_name,
      confidence: Math.round((bestScore * 0.9 + 0.05) * 100) / 100,
    }
  }

  // ── PILOT REQUEST ──────────────────────────────────────────────────────
  const requestPilot = async () => {
    if (!pilotForm.name || !pilotForm.email) { toast('⚠ Please enter your name and email'); return }
    setPilotSending(true)
    try {
      await fetch('https://formspree.io/f/xvzjozzp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          ...pilotForm,
          _subject: `ChainTrace pilot request — ${pilotForm.name}`,
          source: 'ChainTrace Platform',
          emissions_calculated: totals ? fmt(totals.total) + ' tCO₂e' : 'N/A',
        })
      })
      toast('✓ Request sent! Our team will reply within 24 hours.')
      setPilotForm({ name: '', email: '', company: '' })
    } catch {
      toast('⚠ Could not send — please email us directly')
    } finally {
      setPilotSending(false)
    }
  }

  // ── DOWNLOAD CSV ───────────────────────────────────────────────────────
  const downloadCSV = () => {
    const rows = [['Supplier', 'Description', 'Material Type', 'Scope', 'Category', 'Quantity', 'Unit', 'Spend (INR)', 'Emission Factor', 'EF Source', 'tCO₂e', 'Method', 'Quality']]
    transactions.forEach(tx => rows.push([
      tx.supplier_name, tx.description, tx.material_type, tx.scope, tx.ghg_category || '',
      tx.quantity, tx.quantity_unit, tx.spend_inr, tx.emission_factor, tx.ef_source,
      (tx.co2e_tonnes || 0).toFixed(2), tx.calculation_method, tx.data_quality
    ]))
    const csv = rows.map(r => r.map(c => `"${c || ''}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    a.download = 'ChainTrace_Emissions_Report.csv'
    a.click()
    toast('✓ Transaction CSV downloaded')
  }

  const analysed = step === 'results' && totals

  // ── RENDER ─────────────────────────────────────────────────────────────
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', minHeight: 'calc(100vh - 56px)' }}>

      {/* SIDEBAR */}
      <div style={{ background: 'var(--white)', borderRight: '1px solid var(--border)', padding: '16px 10px' }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.08em', padding: '4px 12px', marginBottom: 8 }}>Platform</div>
        {[
          { id: 'measure', emoji: '📊', label: 'Measure' },
          { id: 'reduce',  emoji: '📉', label: 'Reduce' },
          { id: 'offset',  emoji: '🌳', label: 'Offset' },
          { id: 'report',  emoji: '📄', label: 'Report' },
        ].map(({ id, emoji, label }) => (
          <div key={id} onClick={() => setTab(id)} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
            borderRadius: 'var(--r)', fontSize: 13, fontWeight: 500, cursor: 'pointer',
            marginBottom: 2, transition: 'all .15s',
            color: tab === id ? 'var(--signal2)' : 'var(--text2)',
            background: tab === id ? 'var(--teal-light)' : 'transparent',
          }}>
            <span style={{ fontSize: 14, width: 20, textAlign: 'center' }}>{emoji}</span> {label}
          </div>
        ))}

        {/* Compliance status */}
        <div style={{ marginTop: 20, borderTop: '1px solid var(--border)', paddingTop: 14, paddingLeft: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 8 }}>Compliance</div>
          {['CSRD ESRS E1', 'SEBI BRSR Core', 'GRI 305'].map(c => (
            <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 0', fontSize: 11, fontWeight: 600 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: analysed ? 'var(--signal)' : 'var(--border2)' }} />
              <span style={{ color: analysed ? 'var(--signal2)' : 'var(--text3)' }}>{c}</span>
            </div>
          ))}
        </div>
      </div>

      {/* MAIN */}
      <div style={{ padding: 28, background: 'var(--sand)', overflowY: 'auto' }}>

        {/* ── TAB: MEASURE ── */}
        {tab === 'measure' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div className="eyebrow">Step 1 of 4</div>
                <h2 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-.02em', color: 'var(--ink)' }}>Measure emissions</h2>
              </div>
              <div className="live-dot">AI classification active</div>
            </div>

            {/* Company form */}
            <div className="card" style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)', marginBottom: 14 }}>Company details</h3>
              <div className="g2">
                <div className="field">
                  <label>Company name</label>
                  <input value={company.name} onChange={e => setCompany(c => ({ ...c, name: e.target.value }))} placeholder="Your company name" />
                </div>
                <div className="field">
                  <label>Industry sector</label>
                  <select value={company.sector} onChange={e => setCompany(c => ({ ...c, sector: e.target.value }))}>
                    <option value="auto">Auto Components</option>
                    <option value="textile">Textiles & Apparel</option>
                    <option value="pharma">Pharmaceuticals</option>
                    <option value="steel">Steel & Metals</option>
                    <option value="electronics">Electronics</option>
                    <option value="industrial">Industrial Equipment</option>
                  </select>
                </div>
                <div className="field">
                  <label>Reporting year</label>
                  <select value={company.year} onChange={e => setCompany(c => ({ ...c, year: e.target.value }))}>
                    <option>FY 2024–25</option><option>FY 2023–24</option>
                  </select>
                </div>
                <div className="field">
                  <label>Primary EU buyer (optional)</label>
                  <input value={company.buyer} onChange={e => setCompany(c => ({ ...c, buyer: e.target.value }))} placeholder="BMW, H&M, Siemens…" />
                </div>
              </div>
            </div>

            {/* Upload zone */}
            {step === 'upload' && (
              <div className="card" style={{ marginBottom: 16 }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)', marginBottom: 4 }}>Upload procurement data</h3>
                <p className="sm" style={{ marginBottom: 14 }}>Upload a CSV export from any ERP — SAP, Oracle, Tally, Busy, or any spreadsheet. Our AI adapter auto-detects your column format.</p>
                <div {...getRootProps()} style={{
                  border: `2px dashed ${isDragActive ? 'var(--signal)' : 'var(--teal-mid)'}`,
                  borderRadius: 'var(--card-r)', padding: 36, textAlign: 'center', cursor: 'pointer',
                  background: isDragActive ? '#D1FAE5' : 'var(--teal-light)', transition: 'all .2s'
                }}>
                  <input {...getInputProps()} />
                  <div style={{ fontSize: 32, marginBottom: 8 }}>📂</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--signal2)', marginBottom: 4 }}>
                    {isDragActive ? 'Drop your file here' : 'Drop your ERP export here'}
                  </div>
                  <div className="sm">SAP · Oracle · Tally · Busy · Any CSV format · Max 10MB</div>
                </div>
                <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="sm">Don't have data ready?</span>
                  <button className="btn btn-secondary btn-sm" onClick={loadSample}>Load sample dataset (30 transactions)</button>
                </div>
              </div>
            )}

            {/* Column mapping */}
            {step === 'mapping' && (
              <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)', marginBottom: 2 }}>Column mapping — auto-detected</h3>
                    <p className="sm">Detected format: <strong>{erpType}</strong> · {rawRows.length} rows · Confirm or adjust mappings below</p>
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={() => setStep('upload')}>← Change file</button>
                </div>

                {warnings.length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    {warnings.map((w, i) => (
                      <div key={i} className={`callout${w.level === 'error' ? '-amber' : ''} callout`} style={{ marginBottom: 6 }}>
                        {w.level === 'error' ? '⚠' : 'ℹ'} {w.message}
                      </div>
                    ))}
                  </div>
                )}

                <div className="g2" style={{ marginBottom: 16 }}>
                  {Object.entries(mapping).map(([field, info]) => (
                    <div key={field} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: 'var(--teal-light)', border: '1px solid var(--teal-mid)', borderRadius: 'var(--r)', fontSize: 12 }}>
                      <div style={{ color: 'var(--signal)', fontWeight: 700 }}>✓</div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--ink)', textTransform: 'capitalize' }}>{field.replace(/_/g, ' ')}</div>
                        <div className="sm">→ "{info.column}" ({Math.round(info.confidence * 100)}% confidence)</div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={runAnalysis}
                  disabled={analysing}
                >
                  {analysing ? 'Classifying with AI…' : 'Analyse emissions with AI →'}
                </button>
              </div>
            )}

            {/* Results */}
            {step === 'results' && totals && (
              <div>
                <div style={{ padding: '14px 18px', background: 'var(--teal-light)', border: '1px solid var(--teal-mid)', borderRadius: 'var(--card-r)', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                  <div style={{ fontSize: 24 }}>✅</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--signal2)' }}>Analysis complete</div>
                    <div className="sm">{transactions.length} transactions classified · {company.name || 'Your Company'} · {company.year}</div>
                  </div>
                  <button className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }} onClick={() => { setStep('upload'); setTransactions([]); setTotals(null) }}>Start new analysis</button>
                </div>

                {/* Scope stats */}
                <div className="g4" style={{ marginBottom: 20 }}>
                  {[
                    { label: 'Total emissions', val: fmt(totals.total), unit: 'tCO₂e all scopes', color: 'var(--ink)', top: 'var(--ink)' },
                    { label: 'Scope 1 — direct', val: fmt(totals.scope1), unit: `${Math.round(totals.scope1 / totals.total * 100)}% of total`, color: 'var(--amber)', top: 'var(--amber)' },
                    { label: 'Scope 2 — energy', val: fmt(totals.scope2), unit: `${Math.round(totals.scope2 / totals.total * 100)}% of total`, color: 'var(--blue)', top: 'var(--blue)' },
                    { label: 'Scope 3 — supply chain', val: fmt(totals.scope3), unit: `${Math.round(totals.scope3 / totals.total * 100)}% of total`, color: 'var(--signal)', top: 'var(--signal)' },
                  ].map(s => (
                    <div key={s.label} className="stat" style={{ borderTop: `3px solid ${s.top}` }}>
                      <div className="stat-label">{s.label}</div>
                      <div className="stat-num" style={{ color: s.color }}>{s.val}</div>
                      <div className="stat-sub">{s.unit}</div>
                    </div>
                  ))}
                </div>

                {/* Charts */}
                <div className="g2" style={{ marginBottom: 20 }}>
                  <div className="card">
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 14 }}>Emissions by scope</div>
                    <Doughnut
                      data={{
                        labels: ['Scope 1 (direct)', 'Scope 2 (energy)', 'Scope 3 (supply chain)'],
                        datasets: [{ data: [totals.scope1, totals.scope2, totals.scope3], backgroundColor: ['#E8920A', '#1A5FBA', '#00A86B'], borderWidth: 0, hoverOffset: 4 }]
                      }}
                      options={{ responsive: true, plugins: { legend: { position: 'bottom', labels: { color: '#7A9B87', font: { size: 11 }, padding: 10 } } } }}
                    />
                  </div>
                  <div className="card">
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 14 }}>Top emission categories</div>
                    <Bar
                      data={{
                        labels: Object.entries(totals.byCategory).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k]) => k.length > 16 ? k.slice(0, 14) + '…' : k),
                        datasets: [{
                          data: Object.entries(totals.byCategory).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([, v]) => Math.round(v)),
                          backgroundColor: '#00A86B', borderRadius: 4
                        }]
                      }}
                      options={{ indexAxis: 'y', responsive: true, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#7A9B87', font: { size: 10 } }, grid: { color: 'rgba(0,168,107,.08)' } }, y: { ticks: { color: '#4A6B58', font: { size: 10 } }, grid: { display: false } } } }}
                    />
                  </div>
                </div>

                {/* Transaction table */}
                <div className="card" style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em' }}>Transaction audit trail</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <span className="badge badge-green">{transactions.length} transactions</span>
                      <button className="btn btn-secondary btn-sm" onClick={downloadCSV}>⬇ Export CSV</button>
                    </div>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="tbl">
                      <thead>
                        <tr>
                          <th>Supplier</th><th>Line item</th><th>Scope</th>
                          <th>Emission factor</th><th>Source</th><th>Method</th><th>tCO₂e</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map((tx, i) => (
                          <tr key={i}>
                            <td style={{ fontWeight: 600, maxWidth: 140 }}>{tx.supplier_name}</td>
                            <td className="muted">{tx.description} · {(tx.quantity || 0).toLocaleString()} {tx.quantity_unit}</td>
                            <td><span className={`scope ${tx.scope === 1 ? 's1' : tx.scope === 2 ? 's2' : 's3'}`}>S{tx.scope}{tx.ghg_category ? ' ' + tx.ghg_category : ''}</span></td>
                            <td className="muted">{tx.emission_factor} {tx.ef_unit}</td>
                            <td className="muted">{tx.ef_source}</td>
                            <td><span className={`badge ${tx.calculation_method === 'activity_based' ? 'badge-green' : 'badge-amber'}`}>{tx.calculation_method === 'activity_based' ? 'Activity' : 'Spend'}</span></td>
                            <td className="num">{fmt(tx.co2e_tonnes)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Compliance */}
                <div className="card card-teal" style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 14 }}>Compliance assessment</div>
                  <div className="g3">
                    {['EU CSRD — ESRS E1', 'SEBI BRSR Core', 'GRI 305 Aligned'].map(c => (
                      <div key={c} style={{ textAlign: 'center', padding: 14, background: 'var(--white)', borderRadius: 'var(--r)' }}>
                        <div style={{ fontSize: 20, marginBottom: 4 }}>✅</div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--signal2)' }}>{c}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button className="btn btn-primary btn-lg" onClick={() => setTab('reduce')}>View reduction recommendations →</button>
                  <button className="btn btn-secondary" onClick={() => setTab('report')}>Generate report</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB: REDUCE ── */}
        {tab === 'reduce' && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <div className="eyebrow">Step 2 of 4</div>
              <h2 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-.02em', color: 'var(--ink)' }}>Reduce emissions</h2>
            </div>
            {!analysed ? (
              <div className="callout callout-amber">
                ⚠ Complete the Measure step first to see personalised reduction recommendations.
                <br /><button className="btn btn-secondary btn-sm" style={{ marginTop: 8 }} onClick={() => setTab('measure')}>Go to Measure</button>
              </div>
            ) : (
              <>
                <div className="g3" style={{ marginBottom: 20 }}>
                  <div className="stat" style={{ borderTop: '3px solid var(--signal)' }}>
                    <div className="stat-label">Total reducible</div>
                    <div className="stat-num" style={{ color: 'var(--signal)' }}>{fmt(REDUCTION_RECS.reduce((a, r) => a + r.impact, 0))}</div>
                    <div className="stat-sub">tCO₂e per year</div>
                  </div>
                  <div className="stat" style={{ borderTop: '3px solid var(--amber)' }}>
                    <div className="stat-label">Potential cost savings</div>
                    <div className="stat-num" style={{ color: 'var(--amber)' }}>Rs {REDUCTION_RECS.reduce((a, r) => a + r.cost, 0).toFixed(1)} Cr</div>
                    <div className="stat-sub">estimated annual</div>
                  </div>
                  <div className="stat" style={{ borderTop: '3px solid var(--blue)' }}>
                    <div className="stat-label">Reduction potential</div>
                    <div className="stat-num" style={{ color: 'var(--blue)' }}>{Math.round(REDUCTION_RECS.reduce((a, r) => a + r.impact, 0) / totals.total * 100)}%</div>
                    <div className="stat-sub">of total emissions</div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                  {REDUCTION_RECS.map((r, i) => (
                    <div key={i} className="card" style={{ display: 'flex', alignItems: 'flex-start', gap: 14, transition: 'border .2s' }}>
                      <div style={{ width: 42, height: 42, background: 'var(--teal-light)', borderRadius: 'var(--r)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{r.icon}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>{r.title}</div>
                          <span className="badge badge-gray">{r.scope}</span>
                          <span className={`badge ${r.effort === 'Low' ? 'badge-green' : 'badge-amber'}`}>{r.effort} effort</span>
                        </div>
                        <div className="sm" style={{ marginBottom: 6 }}>{r.detail}</div>
                        <div className="sm">⏱ {r.time} · 💰 Saves Rs {r.cost} Cr/year</div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, fontWeight: 700, color: 'var(--signal)' }}>-{r.impact}</div>
                        <div className="sm">tCO₂e/yr</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="card" style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 14 }}>Reduction pathway 2025–2030</div>
                  <Line
                    data={{
                      labels: ['2025', '2026', '2027', '2028', '2029', '2030'],
                      datasets: [
                        { label: 'Business as usual', data: [0, 1, 2, 3, 4, 5].map(i => Math.round(totals.total * (1 + i * 0.03))), borderColor: '#C5272B', backgroundColor: 'rgba(197,39,43,.05)', tension: .3, borderDash: [5, 5] },
                        { label: 'With ChainTrace reductions', data: [0, 1, 2, 3, 4, 5].map(i => Math.round(Math.max(totals.total - i * 1400, totals.total * 0.35))), borderColor: '#00A86B', backgroundColor: 'rgba(0,168,107,.06)', tension: .3, fill: true },
                      ]
                    }}
                    options={{ responsive: true, plugins: { legend: { labels: { color: '#7A9B87', font: { size: 11 } } } }, scales: { y: { ticks: { color: '#7A9B87', font: { size: 10 } }, grid: { color: 'rgba(0,168,107,.06)' } }, x: { ticks: { color: '#7A9B87', font: { size: 10 } }, grid: { display: false } } } }}
                  />
                </div>

                <button className="btn btn-primary btn-lg" onClick={() => setTab('offset')}>Offset remaining emissions →</button>
              </>
            )}
          </div>
        )}

        {/* ── TAB: OFFSET ── */}
        {tab === 'offset' && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <div className="eyebrow">Step 3 of 4</div>
              <h2 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-.02em', color: 'var(--ink)' }}>Offset remaining emissions</h2>
            </div>
            <div className="callout" style={{ marginBottom: 20 }}>
              🌳 All projects verified under Gold Standard, Verra VCS, or India BEE framework. Satellite-monitored monthly.
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)', marginBottom: 10 }}>Calculate offset requirement</h3>
              <div className="g2" style={{ alignItems: 'end' }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Residual emissions to offset (tCO₂e)</label>
                  <input type="number" value={offsetQty} onChange={e => setOffsetQty(e.target.value)} placeholder="e.g. 15000" />
                </div>
                {offsetQty && (
                  <div style={{ padding: '10px 14px', background: 'var(--teal-light)', borderRadius: 'var(--r)', fontSize: 13, color: 'var(--signal2)', fontWeight: 500 }}>
                    To offset {Number(offsetQty).toLocaleString()} tCO₂e ≈ ${Math.round(Number(offsetQty) * 10).toLocaleString()} USD at avg $10/tonne
                  </div>
                )}
              </div>
            </div>

            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>8 verified offset projects</div>
            <div className="g3" style={{ marginBottom: 20 }}>
              {OFFSET_PROJECTS.map(p => (
                <div key={p.id} onClick={() => setSelectedOffsets(s => s[p.id] ? (({ [p.id]: _, ...rest }) => rest)(s) : { ...s, [p.id]: p })}
                  style={{ background: 'var(--white)', border: `${selectedOffsets[p.id] ? '2px solid var(--signal)' : '1px solid var(--border)'}`, borderRadius: 'var(--card-r)', overflow: 'hidden', cursor: 'pointer', transition: 'all .2s', background: selectedOffsets[p.id] ? 'var(--teal-light)' : 'var(--white)' }}>
                  <div style={{ height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, background: 'var(--sand)' }}>{p.emoji}</div>
                  <div style={{ padding: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 2 }}>{p.name}</div>
                    <div className="sm" style={{ marginBottom: 8 }}>📍 {p.location}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, fontWeight: 700, color: 'var(--signal2)' }}>${p.price}<span style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'Inter', fontWeight: 400 }}>/tCO₂e</span></div>
                      <span className="badge badge-green" style={{ fontSize: 9 }}>{p.standard}</span>
                    </div>
                    {selectedOffsets[p.id] && <div style={{ marginTop: 6, fontSize: 11, fontWeight: 700, color: 'var(--signal)' }}>✓ Selected</div>}
                  </div>
                </div>
              ))}
            </div>

            {Object.keys(selectedOffsets).length > 0 && (
              <div className="card card-teal" style={{ marginBottom: 16 }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)', marginBottom: 10 }}>Your offset portfolio</h3>
                {Object.values(selectedOffsets).map(p => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--teal-mid)', fontSize: 13 }}>
                    <span>{p.emoji} {p.name}</span>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--signal)', fontWeight: 600 }}>
                      {offsetQty ? '$' + Math.round(Number(offsetQty) * p.price).toLocaleString() : '$' + p.price + '/t'}
                    </span>
                  </div>
                ))}
                <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div className="sm">Total estimated cost</div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, fontWeight: 700, color: 'var(--signal)' }}>
                      {offsetQty ? '$' + Math.round(Object.values(selectedOffsets).reduce((a, p) => a + Number(offsetQty) * p.price, 0)).toLocaleString() + ' USD' : 'Enter tonnage above'}
                    </div>
                  </div>
                  <button className="btn btn-primary" onClick={() => setTab('report')}>Generate certificate →</button>
                </div>
              </div>
            )}
            <button className="btn btn-secondary" onClick={() => setTab('report')}>Generate full report →</button>
          </div>
        )}

        {/* ── TAB: REPORT ── */}
        {tab === 'report' && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <div className="eyebrow">Step 4 of 4</div>
              <h2 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-.02em', color: 'var(--ink)' }}>Generate compliance report</h2>
            </div>
            {!analysed ? (
              <div className="callout callout-amber">
                ⚠ Complete the Measure step first to generate your report.
                <br /><button className="btn btn-secondary btn-sm" style={{ marginTop: 8 }} onClick={() => setTab('measure')}>Go to Measure</button>
              </div>
            ) : (
              <div className="g2" style={{ gap: 20, alignItems: 'start' }}>
                <div>
                  {/* Format selection */}
                  <div className="card" style={{ marginBottom: 12 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)', marginBottom: 14 }}>Report formats</h3>
                    {[
                      { label: 'EU CSRD — ESRS E1', sub: 'In force Jan 2025 · €10M fine for non-compliance' },
                      { label: 'SEBI BRSR Core', sub: 'Mandatory FY 2024-25 · Top 1000 listed companies' },
                      { label: 'GRI 305 — Emissions', sub: 'Global standard · Investor ESG disclosures' },
                    ].map(f => (
                      <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--teal-light)', border: '1px solid var(--teal-mid)', borderRadius: 'var(--r)', marginBottom: 8 }}>
                        <div style={{ width: 14, height: 14, background: 'var(--signal)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 9, flexShrink: 0 }}>✓</div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{f.label}</div>
                          <div className="sm">{f.sub}</div>
                        </div>
                        <span className="badge badge-green" style={{ marginLeft: 'auto' }}>Ready</span>
                      </div>
                    ))}
                  </div>

                  {/* Methodology */}
                  <div className="card" style={{ marginBottom: 12 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)', marginBottom: 12 }}>Methodology</h3>
                    {['DEFRA 2024 — materials, freight, waste, travel', 'IPCC AR6 — combustion: natural gas, diesel, LPG', 'India CEA 2024 — grid electricity 0.82 kgCO₂e/kWh', 'GHG Protocol Appendix — spend-based gap-fill', 'Full audit trail — every calculation documented'].map(m => (
                      <div key={m} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, marginBottom: 6 }}>
                        <div style={{ color: 'var(--signal)', fontWeight: 700 }}>✓</div> {m}
                      </div>
                    ))}
                  </div>

                  {/* Data quality */}
                  <div className="card" style={{ marginBottom: 12 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)', marginBottom: 12 }}>Data quality score</h3>
                    {(() => {
                      const actPct = Math.round(transactions.filter(t => t.calculation_method === 'activity_based').length / transactions.length * 100)
                      return <>
                        <div style={{ marginBottom: 8 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}><span>Activity-based</span><span style={{ color: 'var(--signal)', fontWeight: 700 }}>{actPct}%</span></div>
                          <div className="prog"><div className="prog-fill" style={{ width: actPct + '%', background: 'var(--signal)' }} /></div>
                        </div>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}><span>Spend-based estimates</span><span style={{ color: 'var(--amber)', fontWeight: 700 }}>{100 - actPct}%</span></div>
                          <div className="prog"><div className="prog-fill" style={{ width: (100 - actPct) + '%', background: 'var(--amber)' }} /></div>
                        </div>
                      </>
                    })()}
                  </div>

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button className="btn btn-primary btn-lg" onClick={() => { window.print(); toast('Opening print dialog — select "Save as PDF"') }}>⬇ Download PDF report</button>
                    <button className="btn btn-secondary" onClick={downloadCSV}>⬇ Transaction CSV</button>
                  </div>
                </div>

                <div>
                  {/* Report preview */}
                  <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 'var(--card-r)', padding: 24, marginBottom: 12, fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>
                    <div style={{ color: 'var(--signal)', fontWeight: 700, letterSpacing: '.08em', fontSize: 10, marginBottom: 12 }}>CHAINTRACE EMISSIONS INTELLIGENCE REPORT</div>
                    <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 20, fontWeight: 700, color: 'var(--ink)', marginBottom: 2 }}>{company.name || 'Your Company'}</div>
                    <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'var(--text2)', marginBottom: 16 }}>{company.year} · {company.sector} sector</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                      <span className="badge badge-green">CSRD Ready</span>
                      <span className="badge badge-blue">BRSR Core</span>
                      <span className="badge badge-green">GRI 305</span>
                    </div>
                    <div className="g2" style={{ gap: 8, marginBottom: 14 }}>
                      {[
                        { label: 'Total tCO₂e', val: fmt(totals.total), color: 'var(--ink)' },
                        { label: 'Scope 3 share', val: Math.round(totals.scope3 / totals.total * 100) + '%', color: 'var(--signal)' },
                      ].map(s => (
                        <div key={s.label} style={{ textAlign: 'center', padding: 12, background: 'var(--sand)', borderRadius: 'var(--r)' }}>
                          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, fontWeight: 700, color: s.color }}>{s.val}</div>
                          <div className="sm" style={{ marginTop: 2 }}>{s.label}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: 'var(--text3)', lineHeight: 1.7, padding: 10, background: 'var(--sand)', borderRadius: 'var(--r)' }}>
                      Prepared in accordance with GHG Protocol Corporate Value Chain Standard. Emission factors: DEFRA 2024, IPCC AR6, India CEA Grid 2024. Formatted for EU CSRD ESRS E1, SEBI BRSR Core, and GRI 305.
                    </div>
                  </div>

                  {/* Pilot request */}
                  <div className="card card-amber">
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)', marginBottom: 4 }}>Ready for real data?</h3>
                    <p className="sm" style={{ marginBottom: 14 }}>Request a free 30-day pilot. Direct SAP S/4HANA OData and Tally Prime XML integration included for Growth plan.</p>
                    <div className="field"><label>Your name</label><input value={pilotForm.name} onChange={e => setPilotForm(p => ({ ...p, name: e.target.value }))} placeholder="Your name" /></div>
                    <div className="field"><label>Work email</label><input type="email" value={pilotForm.email} onChange={e => setPilotForm(p => ({ ...p, email: e.target.value }))} placeholder="you@company.com" /></div>
                    <div className="field"><label>Company & role</label><input value={pilotForm.company} onChange={e => setPilotForm(p => ({ ...p, company: e.target.value }))} placeholder="Your Company — Head of Sustainability" /></div>
                    <button className="btn btn-amber btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} onClick={requestPilot} disabled={pilotSending}>
                      {pilotSending ? 'Sending…' : 'Request free 30-day pilot →'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
