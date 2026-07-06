import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import ToastProvider from './components/Toast.jsx'
import Home from './pages/Home.jsx'
import Platform from './pages/Platform.jsx'
import Pricing from './pages/Pricing.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Nav />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/platform" element={<Platform />} />
          <Route path="/pricing" element={<Pricing />} />
        </Routes>
        <Footer />
      </ToastProvider>
    </BrowserRouter>
  )
}
