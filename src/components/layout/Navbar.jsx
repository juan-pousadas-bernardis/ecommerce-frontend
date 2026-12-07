// src/components/layout/Navbar.jsx
import React, { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { FaShoppingCart, FaBars, FaTimes, FaSignOutAlt, FaUserEdit } from 'react-icons/fa'
import { useAuth } from '../../context/AuthContext'
import { useOrder } from '../../context/OrderContext'
import ProfileModal from '../profile/ProfileModal'

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { count, openCart } = useOrder()

  const toggleMenu = () => setIsMenuOpen((prev) => !prev)
  const closeMenu = () => setIsMenuOpen(false)

  const handleLogoutClick = (e) => {
    e.preventDefault()
    closeMenu()
    logout()
  }

  const handleCartClick = (e) => {
    e.preventDefault()
    closeMenu()
    openCart()
  }

  const handleAvatarClick = (e) => {
    e.preventDefault()
    closeMenu()
    setIsProfileOpen(true)
  }

  const userAvatarSrc = user?.image || user?.avatar || '/assets/images/user2.png'
  const userNameDisplay = user?.name || user?.fullname || 'Mi Cuenta'

  return (
    <>
      <header className="main-header">
        <section className="header-section">
          {/* Logo */}
          <Link to="/" className="logo" onClick={closeMenu}>
            <span>Beat</span>Shop
          </Link>

          {/* Navegación Principal */}
          <nav>
            <ul
              className={`nav-list ${isMenuOpen ? 'mobile-active' : ''}`}
              style={isMenuOpen ? { left: 0 } : {}}
            >
              <li>
                <NavLink to="/" onClick={closeMenu} end>
                  Inicio
                </NavLink>
              </li>
              <li>
                <NavLink to="/products" onClick={closeMenu}>
                  Beats
                </NavLink>
              </li>
              <li>
                <NavLink to="/contact" onClick={closeMenu}>
                  Contacto
                </NavLink>
              </li>
              <li>
                <NavLink to="/about" onClick={closeMenu}>
                  Acerca de
                </NavLink>
              </li>

              {/* Links de administración visibles solo para rol admin */}
              {isAuthenticated && isAdmin && (
                <>
                  <li>
                    <NavLink to="/admin-products" onClick={closeMenu}>
                      Admin Productos
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/admin-users" onClick={closeMenu}>
                      Admin Usuarios
                    </NavLink>
                  </li>
                </>
              )}

              {/* Acciones de usuario en menú móvil */}
              <li className="nav-user-mobile">
                {isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      className="user-profile-badge mobile"
                      onClick={handleAvatarClick}
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <img
                        src={userAvatarSrc}
                        alt={userNameDisplay}
                        className="nav-avatar-circular"
                        onError={(e) => {
                          e.target.onerror = null
                          e.target.src = '/assets/images/user2.png'
                        }}
                      />
                      <span className="user-greeting">
                        Hola, {userNameDisplay} <FaUserEdit style={{ marginLeft: '4px' }} />
                      </span>
                    </button>
                    <button
                      type="button"
                      className="login-btn btn-logout"
                      onClick={handleLogoutClick}
                    >
                      <FaSignOutAlt /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="user-avatar" onClick={closeMenu}>
                      <img src="/assets/images/user2.png" alt="Usuario" />
                    </Link>
                    <Link to="/login" className="login-btn" onClick={closeMenu}>
                      Login
                    </Link>
                  </>
                )}
              </li>
            </ul>
          </nav>

          {/* Área de Usuario en Escritorio */}
          <div className="user-area">
            {/* Ícono de Carrito con Contador Reactivo */}
            <button
              type="button"
              className="cart-icon-btn"
              onClick={handleCartClick}
              title="Abrir carrito"
              aria-label="Abrir carrito"
            >
              <FaShoppingCart />
              <span className="cart-badge-count">{count}</span>
            </button>

            {isAuthenticated ? (
              <div className="user-logged-box desktop-only">
                <button
                  type="button"
                  className="user-avatar-btn"
                  onClick={handleAvatarClick}
                  title="Hacé clic para editar tu perfil"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  <img
                    src={userAvatarSrc}
                    alt={userNameDisplay}
                    className="nav-avatar-circular"
                    onError={(e) => {
                      e.target.onerror = null
                      e.target.src = '/assets/images/user2.png'
                    }}
                  />
                </button>
                <span
                  className="user-name-label"
                  onClick={handleAvatarClick}
                  style={{ cursor: 'pointer' }}
                  title="Editar perfil"
                >
                  {userNameDisplay}
                </span>
                <button
                  type="button"
                  className="login-btn btn-logout"
                  onClick={handleLogoutClick}
                  title="Cerrar sesión"
                >
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            ) : (
              <div className="desktop-only" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Link to="/login" className="user-avatar" title="Iniciar sesión">
                  <img src="/assets/images/user2.png" alt="Usuario" />
                </Link>
                <Link to="/login" className="login-btn">
                  Login
                </Link>
              </div>
            )}
          </div>

          {/* Acciones para Móvil */}
          <div className="header-actions">
            <button
              type="button"
              className="cart-icon-btn"
              onClick={handleCartClick}
              aria-label="Carrito"
            >
              <FaShoppingCart />
              <span className="cart-badge-count">{count}</span>
            </button>

            <button
              type="button"
              className="menu-toggle-label"
              onClick={toggleMenu}
              aria-label="Abrir menú"
              style={{
                background: 'none',
                border: 'none',
                fontSize: '1.4rem',
                color: 'var(--color-text)',
                cursor: 'pointer'
              }}
            >
              {isMenuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </section>
      </header>

      {/* Modal para editar perfil al hacer clic en el avatar */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
    </>
  )
}

export default Navbar
