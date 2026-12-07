// src/pages/PaymentSuccess.jsx
import React, { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useOrder } from '../context/OrderContext'
import { FaCheckCircle, FaHome, FaMusic } from 'react-icons/fa'

const PaymentSuccess = () => {
  const { clearCart } = useOrder()
  const [searchParams] = useSearchParams()
  const paymentId = searchParams.get('payment_id') || searchParams.get('collection_id')

  useEffect(() => {
    clearCart()
  }, [])

  return (
    <main className="main-container">
      <section className="section-container" style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center', padding: '80px 20px' }}>
        <FaCheckCircle style={{ fontSize: '4.2rem', color: '#27ae60', marginBottom: '20px' }} />
        <h1 style={{ marginBottom: '12px' }}>¡Pago Aprobado!</h1>
        <p style={{ color: 'var(--color-text-light)', marginBottom: '16px', fontSize: '1.05rem' }}>
          Gracias por tu compra en <strong>BeatShop</strong>. Tu licencia comercial y los archivos en alta calidad (WAV + MP3 + Stems) están listos.
        </p>
        {paymentId && (
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '24px' }}>
            ID de pago MercadoPago: <strong>{paymentId}</strong>
          </p>
        )}
        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/products" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <FaMusic /> Seguir explorando beats
          </Link>
          <Link to="/" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <FaHome /> Volver al inicio
          </Link>
        </div>
      </section>
    </main>
  )
}

export default PaymentSuccess
