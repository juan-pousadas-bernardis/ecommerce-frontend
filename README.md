# 🎵 BeatShop — E-commerce & Marketplace de Beats (`ecommerce-frontend`)

> **Proyecto Integrador — Tercera Entrega: Fullstack (React + Express + MongoDB + JWT + Cloudinary + MercadoPago)**  
> Marketplace digital para productores y artistas musicales independientes.

---

## 🚀 Descripción del Proyecto

**BeatShop** es una plataforma web de comercio electrónico especializada en la venta y licenciamiento de beats instrumentales de alta calidad (Hip Hop, Trap, R&B, Jazz, House, Electronic, Latin).

Esta entrega final integra el frontend en **React + Vite** con nuestro backend propio en **Node.js + Express + MongoDB Atlas**, autenticación real con **JWT**, carrito global con **`OrderContext`**, rutas protegidas por rol **`admin`**, subida de imágenes a **Cloudinary** y pasarela de pagos con **MercadoPago Checkout Pro**.

---

## 🛠️ Tecnologías Utilizadas

| Tecnología | Rol en el Proyecto |
|---|---|
| **React 18 (Vite)** | Biblioteca de interfaz de usuario y bundler |
| **React Router v6** | Enrutamiento SPA y rutas protegidas (`ProtectedRoute`) |
| **Axios** | Cliente HTTP con interceptor JWT para conectar con el backend |
| **OrderContext** | Contexto global de carrito, creación de órdenes y checkout MercadoPago |
| **AuthContext** | Gestión de sesión JWT, rol y persistencia en `localStorage` |
| **React Hook Form** | Gestión y validación de formularios |
| **SweetAlert2** | Modales y alertas interactivas |
| **React Icons** | Iconografía moderna |

---

## 📦 Pasos para Clonar e Instalar

```bash
# 1. Clonar el repositorio
git clone https://github.com/juan-pousadas-bernardis/ecommerce-frontend

# 2. Ingresar al directorio del proyecto
cd ecommerce-frontend

# 3. Instalar dependencias
npm install

# 4. Configurar variables de entorno
cp .env.example .env
# Completar VITE_BACKEND_URL (por defecto http://localhost:3000)

# 5. Iniciar servidor de desarrollo
npm run dev
```

La aplicación quedará disponible en `http://localhost:5173`.

---

## 🧭 Rutas Principales

| Ruta | Acceso | Descripción |
|---|---|---|
| `/` | Pública | Portada con Hero, información y beats destacados |
| `/products` | Pública | Catálogo completo con buscador y filtros por categoría |
| `/products/:id` | Pública | Detalle individual de beat y reproductor preview |
| `/login` | Pública | Login conectado a `POST /api/users/login` (JWT) |
| `/register` | Pública | Registro conectado a `POST /api/users` |
| `/admin-products` | Solo `admin` | Gestión CRUD de beats y categorías con subida a Cloudinary |
| `/admin-users` | Solo `admin` | Gestión CRUD de usuarios y roles |
| `/payment/success` | Pública | Retorno de pago aprobado en MercadoPago |
| `/payment/failure` | Pública | Retorno de pago rechazado en MercadoPago |
| `/payment/pending` | Pública | Retorno de pago pendiente en MercadoPago |

---

## 👤 Usuarios de Prueba

| Rol | Email | Contraseña |
|---|---|---|
| `admin` | `admin@admin.com` | `1234` |
| `client` | `cliente@cliente.com` | `1234` |# ecommerce-frontend
"# ecommerce-frontend" 
# ecommerce-frontend
