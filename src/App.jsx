// src/App.jsx
import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'

// Layout & UI
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import CartDrawer from './components/cart/CartDrawer'
import ProtectedRoute from './components/ProtectedRoute'

// Páginas
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Register from './pages/Register'
import Login from './pages/Login'
import Admin from './pages/Admin'
import About from './pages/About'
import Contact from './pages/Contact'
import PaymentSuccess from './pages/PaymentSuccess'
import PaymentFailure from './pages/PaymentFailure'
import PaymentPending from './pages/PaymentPending'

// Helper para scrollear hacia arriba en cambios de ruta
const ScrollToTop = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// Página 404 No Encontrado
const NotFound = () => (
  <main className="main-container">
    <section className="section-container" style={{ textAlign: 'center', padding: '100px 20px' }}>
      <h1 style={{ fontSize: '3.5rem', color: 'var(--color-primary)', marginBottom: '16px' }}>404</h1>
      <h2>Página no encontrada</h2>
      <p style={{ margin: '20px 0', color: 'var(--color-text-light)' }}>
        La ruta a la que intentás acceder no existe o fue modificada.
      </p>
      <a href="/" className="btn btn-primary">
        Volver al inicio
      </a>
    </section>
  </main>
)

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar />
      <CartDrawer />
      <Routes>
        {/* Rutas Públicas */}
        <Route path="/" element={<Home />} />

        {/* Rutas de detalle antes de la ruta general */}
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/products" element={<Products />} />

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        {/* Retorno de MercadoPago */}
        <Route path="/payment/success" element={<PaymentSuccess />} />
        <Route path="/payment/failure" element={<PaymentFailure />} />
        <Route path="/payment/pending" element={<PaymentPending />} />

        {/* Panel de Administración protegido por rol admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <Admin initialTab="beats" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-products"
          element={
            <ProtectedRoute requiredRole="admin">
              <Admin initialTab="beats" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-users"
          element={
            <ProtectedRoute requiredRole="admin">
              <Admin initialTab="users" />
            </ProtectedRoute>
          }
        />

        {/* 404 Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  )
}

export default App
