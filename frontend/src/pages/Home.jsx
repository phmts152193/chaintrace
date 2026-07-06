import React from 'react'
import { useNavigate } from 'react-router-dom'

const features = [
  { num: '01', title: 'Connect your ERP', desc: 'Upload CSV from SAP, Oracle, Tally, or Busy. Our AI adapter automatically detects and normalises any column format — no fixed template.' },
  { num: '02', title: 'AI classifies every transaction', desc: 'Every line item is classified into the correct GHG Protocol scope and category with confidence scoring and full audit trail.' },
  { num: '03', title: 'Emissions calculated instantly', desc: 'Activity data multiplied against DEFRA 2024, IPCC AR6, and India CEA emission factor databases. Same databases as PwC and Deloitte.' },
  { num: '04', title: 'Download your report', desc: 'CSRD ESRS E1, SEBI BRSR Core, and GRI 305 formatted PDF. Ready to submit to your EU buyer or SEBI. No formatting required.' },
]

const advantages = [
  'Native Tally and SAP integration — the ERPs Indian manufacturers actually use',
  'SEBI BRSR Core built in natively — mandatory FY 2024-25 for top 1000 listed companies',
  'Starting at $2,500/month — vs Rs 50-200 lakh for a Big 4 consultant annually',
  'First report in 2 days — not 6 months of manual spreadsheet work',
]

const stats = [
  { num: '50K+', label: 'Companies mandated under EU CSRD' },
  { num: '70–90%', label: 'Of emissions sit in Scope 3 supply chain' },
  { num: '$2,500', label: 'Per month starter plan' },
  { num: '2 days', label: 'To your first CSRD-ready report' },
]

export default function Home() {
  const nav = useNavigate()

  return (
    <div>
      {/* HERO */}
      <div style={{ background: 'var(--ink)', padding: '72px 24px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
          <div>
            <div style={{
              display: 'inline-block', background: 'rgba(0,168,107,.15)',
              border: '1px solid rgba(0,168,107,.3)', color: 'var(--signal)',
              fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase',
              padding: '5px 14px', borderRadius: 100, marginBottom: 18
            }}>CSRD · SEBI BRSR · GRI 305</div>

            <h1 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 700, lineHeight: 1.05, letterSpacing: '-.03em', color: '#fff', marginBottom: 14, maxWidth: 520 }}>
              Your supply chain emissions — measured in days, not months
            </h1>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,.65)', lineHeight: 1.75, maxWidth: 460, marginBottom: 28 }}>
              ChainTrace connects to SAP, Oracle, and Tally. Our AI adapter classifies every supplier transaction and generates an audit-ready Scope 3 report before your next board meeting.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-lg" onClick={() => nav('/platform')}>
                Run free emissions analysis →
              </button>
              <button className="btn btn-lg" style={{ background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.2)', color: '#fff' }} onClick={() => nav('/pricing')}>
                View pricing
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {stats.map(s => (
              <div key={s.num} style={{ background: 'rgba(255,255,255,.05)', borderRadius: 12, padding: 20, textAlign: 'center' }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 28, fontWeight: 700, color: 'var(--signal)', marginBottom: 4 }}>{s.num}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,.5)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '.07em' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* COMPLIANCE STRIP */}
      <div style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)', padding: '14px 24px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.08em' }}>Compliance ready for</div>
          {['EU CSRD ESRS E1', 'SEBI BRSR Core', 'GRI 305', 'GHG Protocol', 'IPCC AR6', 'DEFRA 2024'].map(c => (
            <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 100, padding: '5px 12px', fontSize: 12, fontWeight: 600 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--signal)' }} />
              {c}
            </div>
          ))}
          <div className="live-dot" style={{ marginLeft: 'auto' }}>Live platform</div>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div style={{ padding: '56px 24px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <div className="eyebrow">How ChainTrace works</div>
          <h2 style={{ fontSize: 'clamp(20px,3vw,32px)', fontWeight: 700, letterSpacing: '-.02em', color: 'var(--ink)', marginBottom: 6, maxWidth: 480 }}>
            Four steps from raw ERP data to audit-ready report
          </h2>
          <p className="lead" style={{ maxWidth: 480, marginBottom: 32 }}>
            No consultant. No custom implementation. No months of setup.
          </p>

          {/* Formula */}
          <div style={{ background: 'var(--ink)', borderRadius: 'var(--card-r)', padding: '16px 24px', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span style={{ color: 'rgba(255,255,255,.4)', fontSize: 11 }}>CALCULATION METHOD</span>
            {['Activity Data', '×', 'Emission Factor', '÷ 1000', '=', 'tCO₂e'].map((p, i) =>
              ['×', '÷ 1000', '='].includes(p)
                ? <span key={i} style={{ color: 'rgba(255,255,255,.35)', fontSize: 16 }}>{p}</span>
                : <span key={i} style={{ color: 'var(--signal)', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{p}</span>
            )}
            <span style={{ color: 'rgba(255,255,255,.25)', fontSize: 11, marginLeft: 'auto' }}>Same formula as PwC — automated</span>
          </div>

          <div className="g4">
            {features.map(f => (
              <div key={f.num} className="card">
                <div style={{ width: 32, height: 32, background: 'var(--teal-light)', borderRadius: 'var(--r)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, marginBottom: 12, color: 'var(--signal)', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace' " }}>{f.num}</div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>{f.title}</h3>
                <p className="sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* WHY CHAINTRACE */}
      <div style={{ background: 'var(--white)', padding: '56px 24px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <div className="g2" style={{ alignItems: 'center', gap: 48 }}>
            <div>
              <div className="eyebrow">Why ChainTrace</div>
              <h2 style={{ fontSize: 'clamp(20px,3vw,30px)', fontWeight: 700, letterSpacing: '-.02em', color: 'var(--ink)', marginBottom: 14, maxWidth: 420 }}>
                Built specifically for Indian and Asian manufacturers
              </h2>
              <p className="lead" style={{ marginBottom: 20 }}>
                Every existing platform was built for US enterprises at $100K+/year. ChainTrace is built for manufacturers supplying to EU buyers — with native Tally support, SEBI BRSR compliance, and a price point that makes sense.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {advantages.map((a, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ width: 20, height: 20, background: 'var(--teal-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--signal)', fontSize: 10, fontWeight: 700, flexShrink: 0, marginTop: 1 }}>✓</div>
                    <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6 }}>{a}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="card" style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 14 }}>Regulatory urgency</div>
                {[
                  { label: 'EU CSRD enforcement', status: 'Active Jan 2025', color: 'var(--red)', pct: 100 },
                  { label: 'SEBI BRSR Core mandatory', status: 'FY 2024-25', color: 'var(--amber)', pct: 100 },
                  { label: 'BMW / VW supplier mandates', status: 'Now', color: 'var(--signal)', pct: 100 },
                ].map(r => (
                  <div key={r.label} style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span style={{ fontWeight: 600 }}>{r.label}</span>
                      <span style={{ color: r.color, fontWeight: 700 }}>{r.status}</span>
                    </div>
                    <div className="prog"><div className="prog-fill" style={{ width: r.pct + '%', background: r.color }} /></div>
                  </div>
                ))}
              </div>
              <div className="card card-teal">
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', marginBottom: 4 }}>
                  "Watershed proved this is a $1B market. We are building the Watershed for Asia."
                </div>
                <div className="sm">ChainTrace · Applying to Y Combinator Fall 2026</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ padding: '56px 24px', textAlign: 'center' }}>
        <div className="eyebrow">Try it now — free</div>
        <h2 style={{ fontSize: 'clamp(20px,3vw,32px)', fontWeight: 700, letterSpacing: '-.02em', color: 'var(--ink)', marginBottom: 10 }}>
          See your Scope 3 emissions in 2 minutes
        </h2>
        <p className="lead" style={{ maxWidth: 420, margin: '0 auto 24px' }}>
          Upload your procurement data or use our sample dataset. No signup. No credit card.
        </p>
        <button className="btn btn-primary btn-lg" onClick={() => nav('/platform')}>
          Run free emissions analysis →
        </button>
      </div>
    </div>
  )
}
