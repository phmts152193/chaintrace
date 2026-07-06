import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

export default function Nav() {
  const loc = useLocation()
  const nav = useNavigate()

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 200,
      background: 'rgba(247,246,242,0.96)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)', height: 56,
      display: 'flex', alignItems: 'center', padding: '0 24px', gap: 0
    }}>
      <Link to="/" style={{
        fontSize: 17, fontWeight: 700, color: 'var(--signal)',
        letterSpacing: '-0.02em', marginRight: 'auto', textDecoration: 'none'
      }}>
        Chain<span style={{ color: 'var(--ink)' }}>Trace</span>
      </Link>

      <div style={{ display: 'flex', gap: 2 }}>
        {[
          { to: '/', label: 'Home' },
          { to: '/platform', label: 'Platform' },
          { to: '/pricing', label: 'Pricing' },
        ].map(({ to, label }) => (
          <Link key={to} to={to} style={{
            fontSize: 13, fontWeight: 500,
            color: loc.pathname === to ? 'var(--signal)' : 'var(--text2)',
            padding: '6px 12px', borderRadius: 'var(--r)', textDecoration: 'none',
            background: loc.pathname === to ? 'var(--teal-light)' : 'transparent',
            transition: 'all .15s'
          }}>{label}</Link>
        ))}
      </div>

      <span style={{
        fontSize: 11, fontWeight: 600, color: 'var(--signal3)',
        background: 'var(--teal-mid)', padding: '3px 10px',
        borderRadius: 100, margin: '0 12px'
      }}>Beta</span>

      <button className="btn btn-primary" onClick={() => nav('/platform')}>
        Start free analysis
      </button>
    </nav>
  )
}
