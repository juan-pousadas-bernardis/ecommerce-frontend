// src/components/cart/CartDrawer.jsx
import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useOrder } from '../../context/OrderContext'
import { useAuth } from '../../context/AuthContext'
import Swal from 'sweetalert2'
import {
  FaTimes,
  FaTrash,
  FaMinus,
  FaPlus,
  FaShoppingBag,
  FaMusic,
  FaCheckCircle,
  FaCreditCard
} from 'react-icons/fa'

const CartDrawer = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const {
    order,
    count,
    total,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    clearCartWithConfirm,
    createOrder,
    checkout
  } = useOrder()

  if (!isCartOpen) return null

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      closeCart()
      await Swal.fire({
        title: 'Iniciá sesión para comprar',
        text: 'Debes ingresar con tu cuenta para finalizar la compra.',
        icon: 'info',
        confirmButtonColor: '#6741BE',
        confirmButtonText: 'Ir al Login'
      })
      navigate('/login')
      return
    }

    await checkout()
  }

  const handleCreateOrderOnly = async () => {
    if (!isAuthenticated) {
      closeCart()
      navigate('/login')
      return
    }

    try {
      Swal.fire({ title: 'Registrando orden...', allowOutsideClick: false, didOpen: () => Swal.showLoading() })
      const created = await createOrder()
      closeCart()
      Swal.fire({
        title: '¡Orden Confirmada!',
        text: `Tu orden #${created?.id || created?._id || ''} fue registrada con éxito.`,
        icon: 'success',
        confirmButtonColor: '#6741BE'
      })
    } catch (error) {
      Swal.fire({
        title: 'Error al crear orden',
        text: error.response?.data?.message || error.message,
        icon: 'error',
        confirmButtonColor: '#6741BE'
      })
    }
  }

  const handleImageError = (e) => {
    e.target.onerror = null
    e.target.src = '/assets/images/products/ref_img.jpg'
  }

  return (
    <div className="cart-drawer-overlay" onClick={closeCart}>
      <div className="cart-drawer-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="cart-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FaShoppingBag style={{ color: 'var(--color-primary)', fontSize: '1.2rem' }} />
            <h3>Tu Carrito</h3>
            <span className="cart-count-chip">{count}</span>
          </div>
          <button
            type="button"
            className="cart-close-btn"
            onClick={closeCart}
            aria-label="Cerrar carrito"
          >
            <FaTimes />
          </button>
        </div>

        {/* Body */}
        <div className="cart-drawer-body">
          {order.length === 0 ? (
            <div className="cart-empty-view">
              <div className="empty-cart-icon">
                <FaMusic />
              </div>
              <h4>Tu carrito está vacío</h4>
              <p>Todavía no agregaste ningún beat a tu compra.</p>
              <Link to="/products" className="btn btn-primary" onClick={closeCart}>
                Explorar catálogo de beats
              </Link>
            </div>
          ) : (
            <div className="cart-items-list">
              {order.map((item) => {
                const unitPrice = Number(item.price || 0)
                const qty = item.quantity || 1
                const itemTotal = unitPrice * qty
                const itemId = item.id || item._id

                return (
                  <div key={itemId} className="cart-item-row">
                    <img
                      src={item.image || '/assets/images/products/ref_img.jpg'}
                      alt={item.name}
                      onError={handleImageError}
                      className="cart-item-thumb"
                    />

                    <div className="cart-item-info">
                      <div className="cart-item-header">
                        <h4>{item.name}</h4>
                        <button
                          type="button"
                          className="cart-item-delete"
                          onClick={() => removeFromCart(itemId)}
                          title="Eliminar beat del carrito"
                        >
                          <FaTrash />
                        </button>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                        {item.category && (
                          <span className="cart-item-category">{item.category}</span>
                        )}
                        <span>${unitPrice.toLocaleString('es-AR')} c/u</span>
                      </div>

                      <div className="cart-item-pricing">
                        <div className="qty-controls">
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => updateQuantity(itemId, -1)}
                            title="Disminuir cantidad"
                          >
                            <FaMinus />
                          </button>
                          <span className="qty-value">{qty}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => updateQuantity(itemId, 1)}
                            title="Aumentar cantidad"
                          >
                            <FaPlus />
                          </button>
                        </div>

                        <div className="cart-item-total" title="Subtotal">
                          ${itemTotal.toLocaleString('es-AR')}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {order.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-subtotal-row">
              <span>Total:</span>
              <span className="cart-total-amount">
                ${total.toLocaleString('es-AR')}
              </span>
            </div>

            <p className="cart-download-notice">
              <FaCheckCircle style={{ color: '#27ae60' }} /> Descarga inmediata con licencia comercial
            </p>

            <div className="cart-footer-actions">
              <button
                type="button"
                className="btn btn-primary cart-checkout-btn"
                onClick={handleCheckout}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <FaCreditCard /> Pagar con MercadoPago
              </button>

              <button
                type="button"
                className="btn btn-secondary cart-clear-btn"
                onClick={handleCreateOrderOnly}
              >
                Finalizar compra (Registrar orden)
              </button>

              <button
                type="button"
                className="btn btn-secondary cart-clear-btn"
                onClick={clearCartWithConfirm}
                style={{ color: '#e74c3c', borderColor: '#e74c3c' }}
              >
                Vaciar Carrito
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CartDrawer
