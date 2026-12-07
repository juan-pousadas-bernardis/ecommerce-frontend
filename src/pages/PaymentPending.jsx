// src/pages/PaymentPending.jsx
import React from 'react'
import { Link } from 'react-router-dom'
import { FaClock, FaHome, FaMusic } from 'react-icons/fa'

const PaymentPending = () => {
  return (
    <main className="main-container">
      <section className="section-container" style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center', padding: '80px 20px' }}>
        <FaClock style={{ fontSize: '4.2rem', color: '#f39c12', marginBottom: '20px' }} />
        <h1 style={{ marginBottom: '12px' }}>Pago Pendiente</h1>
        <p style={{ color: 'var(--color-text-light)', marginBottom: '28px', fontSize: '1.05rem' }}>
          Tu pago está pendiente de acreditación por MercadoPago. Una vez que se confirme, se actualizará el estado de tu orden automáticamente.
        </p>
        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/products" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <FaMusic /> Explorar más beats
          </Link>
          <Link to="/" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <FaHome /> Volver al inicio
          </Link>
        </div>
      </section>
    </main>
  )
}

export default PaymentPending
