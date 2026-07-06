import React from 'react'
import { useNavigate } from 'react-router-dom'

const plans = [
  {
    name: 'Starter', price: '$2,500', period: '/month', inr: '≈ Rs 2.1 lakh/month',
    featured: false,
    features: ['Up to 50 suppliers tracked', 'CSV / Excel upload, any format', 'Scope 1, 2 & 3 calculation', 'CSRD & BRSR PDF report', 'GRI 305 aligned output', 'Email support'],
    cta: 'Start free trial'
  },
  {
    name: 'Growth', price: '$8,000', period: '/month', inr: '≈ Rs 6.7 lakh/month',
    featured: true,
    features: ['Up to 500 suppliers tracked', 'SAP S/4HANA OData direct integration', 'Tally Prime XML API integration', 'Real-time live dashboard', 'Supplier self-reporting portal', 'Monthly automated reports', 'Full audit trail & methodology docs', 'Dedicated customer success manager'],
    cta: 'Request pilot'
  },
  {
    name: 'Enterprise', price: 'Custom', period: 'from $25,000/month', inr: 'Annual contract',
    featured: false,
    features: ['Unlimited suppliers', 'Custom ERP integrations', 'White-label reporting', 'Multi-site & subsidiary tracking', 'Third-party auditor access portal', 'Dedicated account team', '99.9% uptime SLA'],
    cta: 'Contact sales'
  }
]

export default function Pricing() {
  const nav = useNavigate()

  return (
    <div style={{ padding: '56px 24px' }}>
      <div style={{ maxWidth: 1080, margin: '0 auto' }}>
        <div className="eyebrow">Pricing</div>
        <h2 style={{ fontSize: 'clamp(20px,3vw,36px)', fontWeight: 700, letterSpacing: '-.02em', color: 'var(--ink)', marginBottom: 6, maxWidth: 500 }}>
          Replace your Rs 1 Cr consultant bill
        </h2>
        <p className="lead" style={{ maxWidth: 500, marginBottom: 40 }}>
          The same DEFRA and IPCC emission factor databases your Big 4 consultant uses — automated, continuous, and 20x cheaper.
        </p>

        <div className="g3" style={{ marginBottom: 40 }}>
          {plans.map(p => (
            <div key={p.name} className="card" style={{ position: 'relative', border: p.featured ? '2px solid var(--signal)' : '1px solid var(--border)' }}>
              {p.featured && (
                <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: 'var(--signal)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px 14px', borderRadius: 100, textTransform: 'uppercase', letterSpacing: '.08em', whiteSpace: 'nowrap' }}>
                  Most popular
                </div>
              )}
              <div style={{ fontSize: 11, fontWeight: 700, color: p.featured ? 'var(--signal)' : 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>{p.name}</div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 32, fontWeight: 700, color: 'var(--ink)', marginBottom: 2 }}>{p.price}</div>
              <div className="sm" style={{ marginBottom: 4 }}>{p.period}</div>
              <div style={{ fontSize: 12, color: 'var(--signal)', fontWeight: 600, marginBottom: 18 }}>{p.inr}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
                {p.features.map(f => (
                  <div key={f} style={{ display: 'flex', gap: 8, fontSize: 12 }}>
                    <span style={{ color: 'var(--signal)', fontWeight: 700 }}>✓</span> {f}
                  </div>
                ))}
              </div>
              <button
                className={`btn ${p.featured ? 'btn-primary' : 'btn-secondary'}`}
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => nav('/platform')}
              >
                {p.cta}
              </button>
            </div>
          ))}
        </div>

        <div className="callout">
          <strong>The consultant replacement argument:</strong> A mid-size manufacturer currently pays Rs 50-200 lakh per year for a manual Big 4 Scope 3 report — once a year, 6 months to produce, outdated by publication. ChainTrace Growth plan costs Rs 80 lakh per year — continuously updated, real-time dashboard, ERP-integrated, and ready for audit at any moment.
        </div>
      </div>
    </div>
  )
}
