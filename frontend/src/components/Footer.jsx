import React from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--white)', borderTop: '1px solid var(--border)',
      padding: '28px 24px', marginTop: 40
    }}>
      <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--signal)' }}>
          Chain<span style={{ color: 'var(--ink)' }}>Trace</span>
          <span style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 400, marginLeft: 8 }}>
            AI-Powered Scope 3 Emissions Intelligence
          </span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text3)', display: 'flex', gap: 20 }}>
          <Link to="/" style={{ color: 'var(--text3)', textDecoration: 'none' }}>Home</Link>
          <Link to="/platform" style={{ color: 'var(--text3)', textDecoration: 'none' }}>Platform</Link>
          <Link to="/pricing" style={{ color: 'var(--text3)', textDecoration: 'none' }}>Pricing</Link>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text3)' }}>
          © 2026 ChainTrace · Built for Indian & Asian manufacturers
        </div>
      </div>
    </footer>
  )
}
