// src/context/CartContext.jsx
// Alias de compatibilidad hacia OrderContext para no duplicar estado del carrito
import { OrderProvider, useOrder } from './OrderContext'

export const CartProvider = OrderProvider
export const useCart = useOrder
