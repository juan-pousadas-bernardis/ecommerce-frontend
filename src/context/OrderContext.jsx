// src/context/OrderContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import api from '../services/api'
import Swal from 'sweetalert2'

const OrderContext = createContext()

const calculateCount = (items) =>
  items.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0)

const calculateTotal = (items) =>
  items.reduce((acc, item) => acc + Number(item.price || 0) * (Number(item.quantity) || 1), 0)

export const OrderProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth()
  const userKey = user?.email ? `beatshop_cart_${user.email}` : 'beatshop_cart_guest'

  const [order, setOrder] = useState([])
  const [count, setCount] = useState(0)
  const [total, setTotal] = useState(0)
  const [isCartOpen, setIsCartOpen] = useState(false)

  // Cargar carrito específico del usuario actual
  useEffect(() => {
    try {
      const saved = localStorage.getItem(userKey)
      const parsed = saved ? JSON.parse(saved) : []
      const safeOrder = Array.isArray(parsed) ? parsed : []
      setOrder(safeOrder)
      setCount(calculateCount(safeOrder))
      setTotal(calculateTotal(safeOrder))
    } catch {
      setOrder([])
      setCount(0)
      setTotal(0)
    }
  }, [userKey])

  // Sincronizar localStorage, count y total cuando cambia order
  useEffect(() => {
    localStorage.setItem(userKey, JSON.stringify(order))
    setCount(calculateCount(order))
    setTotal(calculateTotal(order))
  }, [order, userKey])

  const openCart = () => setIsCartOpen(true)
  const closeCart = () => setIsCartOpen(false)
  const toggleCart = () => setIsCartOpen((prev) => !prev)

  const addItemToCart = (product) => {
    const prodId = String(product.id || product._id)
    setOrder((prevOrder) => {
      const existingIndex = prevOrder.findIndex(
        (item) => String(item.id || item._id) === prodId
      )

      if (existingIndex > -1) {
        const updated = [...prevOrder]
        const nextQty = (updated[existingIndex].quantity || 1) + 1
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: nextQty
        }

        Swal.fire({
          title: '¡Cantidad aumentada!',
          text: `"${product.name}" ahora tiene ${nextQty} unidad(es) en tu carrito.`,
          icon: 'success',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1800
        })

        return updated
      }

      const newItem = {
        ...product,
        id: prodId,
        quantity: 1
      }

      Swal.fire({
        title: '¡Beat agregado!',
        text: `"${product.name}" se sumó a tu carrito de compras.`,
        icon: 'success',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1800
      })

      return [...prevOrder, newItem]
    })
  }

  const removeFromCart = (productId) => {
    const targetId = String(productId)
    const itemToRemove = order.find((item) => String(item.id || item._id) === targetId)
    setOrder((prev) => prev.filter((item) => String(item.id || item._id) !== targetId))

    if (itemToRemove) {
      Swal.fire({
        title: 'Beat removido',
        text: `"${itemToRemove.name}" fue quitado de tu carrito.`,
        icon: 'info',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500
      })
    }
  }

  const updateQuantity = (productId, delta) => {
    const targetId = String(productId)
    setOrder((prev) =>
      prev
        .map((item) => {
          if (String(item.id || item._id) === targetId) {
            const newQty = (item.quantity || 1) + delta
            return newQty > 0 ? { ...item, quantity: newQty } : null
          }
          return item
        })
        .filter(Boolean)
    )
  }

  const clearCart = () => {
    setOrder([])
    setCount(0)
    setTotal(0)
    localStorage.removeItem(userKey)
  }

  const clearCartWithConfirm = () => {
    if (order.length === 0) return

    Swal.fire({
      title: '¿Vaciar carrito?',
      text: 'Se eliminarán todos los beats seleccionados.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e74c3c',
      cancelButtonColor: '#6741BE',
      confirmButtonText: 'Sí, vaciar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        clearCart()
        Swal.fire({
          title: 'Carrito vacío',
          icon: 'success',
          timer: 1200,
          showConfirmButton: false
        })
      }
    })
  }

  const createOrder = async () => {
    if (order.length === 0) return null

    const payload = {
      items: order.map((item) => ({
        productId: item.id || item._id,
        name: item.name,
        price: Number(item.price || 0),
        quantity: item.quantity || 1,
        image: item.image || ''
      })),
      total
    }

    const { data } = await api.post('/api/orders', payload)
    clearCart()
    return data
  }

  const checkout = async () => {
    if (order.length === 0) return

    if (!isAuthenticated) {
      closeCart()
      await Swal.fire({
        title: 'Iniciá sesión para comprar',
        text: 'Necesitás iniciar sesión con tu cuenta antes de continuar al pago.',
        icon: 'info',
        confirmButtonColor: '#6741BE',
        confirmButtonText: 'Ir al Login'
      })
      window.location.href = '/login'
      return
    }

    try {
      Swal.fire({
        title: 'Preparando pago con MercadoPago...',
        text: 'Estamos generando tu orden y enlace seguro de pago.',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      })

      // 1. Registrar la orden pendiente en el backend
      const orderPayload = {
        items: order.map((item) => ({
          productId: item.id || item._id,
          name: item.name,
          price: Number(item.price || 0),
          quantity: item.quantity || 1,
          image: item.image || ''
        })),
        total
      }
      const { data: createdOrder } = await api.post('/api/orders', orderPayload)

      // 2. Transformar ítems al formato esperado por MercadoPago Checkout Pro
      const mpItems = order.map((item) => ({
        title: item.name,
        quantity: item.quantity || 1,
        unit_price: Number(item.price || 0),
        currency_id: 'ARS'
      }))

      // 3. Crear preferencia de pago en el backend
      const { data: prefData } = await api.post('/api/payments/create-preference', {
        items: mpItems,
        orderId: createdOrder.id || createdOrder._id
      })

      if (!prefData?.init_point) {
        throw new Error('El servidor no devolvió una URL de pago válida (init_point)')
      }

      Swal.close()
      // 4. Redirigir a MercadoPago Checkout Pro
      window.location.href = prefData.init_point
    } catch (error) {
      console.error('Error en checkout con MercadoPago:', error)
      const msg =
        error.response?.data?.message ||
        error.message ||
        'No se pudo iniciar el pago con MercadoPago.'
      Swal.fire({
        title: 'No se pudo iniciar el pago',
        text: msg,
        icon: 'error',
        confirmButtonColor: '#6741BE'
      })
    }
  }

  return (
    <OrderContext.Provider
      value={{
        order,
        count,
        total,
        items: order,
        totalCount: count,
        totalAmount: total,
        isCartOpen,
        openCart,
        closeCart,
        toggleCart,
        addItemToCart,
        addToCart: addItemToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        clearCartWithConfirm,
        createOrder,
        checkout
      }}
    >
      {children}
    </OrderContext.Provider>
  )
}

export const useOrder = () => {
  const context = useContext(OrderContext)
  if (!context) {
    throw new Error('useOrder debe ser utilizado dentro de un OrderProvider')
  }
  return context
}
