// src/pages/Login.jsx
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { loginUser } from '../services/users.service'
import Swal from 'sweetalert2'
import { FaUserCheck, FaSignOutAlt, FaHome, FaSignInAlt } from 'react-icons/fa'

const Login = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated, login, logout } = useAuth()
  const [loadingLogin, setLoadingLogin] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    mode: 'onTouched'
  })

  if (isAuthenticated && user) {
    const avatarImg = user.image || user.avatar || '/assets/images/user2.png'
    return (
      <main className="main-container">
        <section className="register-section section-container">
          <div className="register-form active-session-card" style={{ textAlign: 'center' }}>
            <div className="active-user-avatar-wrap">
              <img
                src={avatarImg}
                alt={user.name}
                className="nav-avatar-circular large"
                onError={(e) => {
                  e.target.onerror = null
                  e.target.src = '/assets/images/user2.png'
                }}
              />
            </div>

            <h2>Sesión Activa</h2>
            <p style={{ margin: '12px 0 6px 0', fontSize: '1.1rem', color: 'var(--color-text)' }}>
              Hola, <strong>{user.name || user.fullname}</strong>
            </p>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
              {user.email} ({user.role === 'admin' ? 'Administrador' : 'Cliente'})
            </p>

            <div className="session-alert-box">
              <FaUserCheck style={{ color: '#27ae60', fontSize: '1.2rem' }} />
              <span>Ya estás autenticado en BeatShop. No es necesario volver a iniciar sesión.</span>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <Link to="/" className="btn btn-primary" style={{ flex: 1 }}>
                <FaHome style={{ marginRight: '6px' }} /> Ir al inicio
              </Link>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={logout}
                style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <FaSignOutAlt /> Cerrar sesión
              </button>
            </div>
          </div>
        </section>
      </main>
    )
  }

  const onSubmit = async (data) => {
    setLoadingLogin(true)
    try {
      const { token, user: loggedUser } = await loginUser({
        email: data.email,
        password: data.password
      })

      login(loggedUser, token)

      await Swal.fire({
        title: '¡Bienvenido/a!',
        text: `Hola, ${loggedUser.name}. Sesión iniciada con éxito.`,
        icon: 'success',
        confirmButtonColor: '#6741BE',
        timer: 1400,
        showConfirmButton: false
      })

      navigate('/')
    } catch (err) {
      console.error('Error durante el inicio de sesión:', err)
      const message =
        err.response?.data?.message ||
        'Email o contraseña incorrectos, o el servidor no está disponible.'
      Swal.fire({
        title: 'No se pudo iniciar sesión',
        text: message,
        icon: 'error',
        confirmButtonColor: '#6741BE'
      })
    } finally {
      setLoadingLogin(false)
    }
  }

  return (
    <main className="main-container">
      <section className="register-section section-container">
        <form className="register-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <h2>Iniciar Sesión</h2>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email">Correo electrónico</label>
            <input
              type="email"
              id="email"
              placeholder="tu@email.com"
              className={errors.email ? 'has-error' : ''}
              {...register('email', {
                required: 'El correo electrónico es requerido',
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: 'Formato de correo no válido'
                }
              })}
            />
            {errors.email && <span className="form-error">{errors.email.message}</span>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              placeholder="Tu contraseña"
              className={errors.password ? 'has-error' : ''}
              {...register('password', {
                required: 'La contraseña es requerida'
              })}
            />
            {errors.password && <span className="form-error">{errors.password.message}</span>}
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={loadingLogin}
            style={{
              opacity: loadingLogin ? 0.7 : 1,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <FaSignInAlt />
            {loadingLogin ? 'Verificando credenciales...' : 'Iniciar Sesión'}
          </button>

          <Link to="/register" className="false-account">
            ¿No tenés cuenta? Creá una acá
          </Link>
        </form>
      </section>
    </main>
  )
}

export default Login
