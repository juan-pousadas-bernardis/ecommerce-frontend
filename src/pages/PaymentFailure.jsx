// src/pages/PaymentFailure.jsx
import React from 'react'
import { Link } from 'react-router-dom'
import { useOrder } from '../context/OrderContext'
import { FaTimesCircle, FaShoppingCart, FaHome } from 'react-icons/fa'

const PaymentFailure = () => {
  const { openCart } = useOrder()

  return (
    <main className="main-container">
      <section className="section-container" style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center', padding: '80px 20px' }}>
        <FaTimesCircle style={{ fontSize: '4.2rem', color: '#e74c3c', marginBottom: '20px' }} />
        <h1 style={{ marginBottom: '12px' }}>Pago Rechazado</h1>
        <p style={{ color: 'var(--color-text-light)', marginBottom: '28px', fontSize: '1.05rem' }}>
          No se pudo completar el pago a través de MercadoPago. Tu carrito sigue guardado para que puedas intentarlo nuevamente con otro medio de pago.
        </p>
        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCart}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <FaShoppingCart /> Reintentar desde el carrito
          </button>
          <Link to="/" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <FaHome /> Volver al inicio
          </Link>
        </div>
      </section>
    </main>
  )
}

export default PaymentFailure
