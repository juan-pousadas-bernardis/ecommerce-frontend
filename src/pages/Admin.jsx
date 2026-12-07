// src/pages/Admin.jsx
import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from '../services/products.service'
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser
} from '../services/users.service'
import {
  getCategories,
  createCategory,
  deleteCategory
} from '../services/categories.service'
import ProductTable from '../components/products/ProductTable'
import Loader from '../components/ui/Loader'
import ImageUploadField from '../components/ui/ImageUploadField'
import Swal from 'sweetalert2'
import {
  FaMusic,
  FaUsers,
  FaPlus,
  FaSave,
  FaEdit,
  FaTrash,
  FaTags
} from 'react-icons/fa'

const DEFAULT_CATEGORIES = ['Hip Hop', 'Trap', 'R&B', 'Jazz', 'House', 'Electronic', 'Latin']

const Admin = ({ initialTab = 'beats' }) => {
  const { isAuthenticated, isAdmin } = useAuth()

  const [activeTab, setActiveTab] = useState(initialTab)

  // Estado de Productos (Beats)
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [editingProduct, setEditingProduct] = useState(null)
  const [newProductImg, setNewProductImg] = useState('')
  const [newProductFile, setNewProductFile] = useState(null)
  const [editProductImg, setEditProductImg] = useState('')
  const [editProductFile, setEditProductFile] = useState(null)

  // Estado de Categorías
  const [categories, setCategories] = useState([])
  const [newCategoryName, setNewCategoryName] = useState('')

  // Estado de Usuarios
  const [users, setUsers] = useState([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [editingUser, setEditingUser] = useState(null)
  const [newUserImg, setNewUserImg] = useState('')
  const [newUserFile, setNewUserFile] = useState(null)
  const [editUserImg, setEditUserImg] = useState('')
  const [editUserFile, setEditUserFile] = useState(null)

  useEffect(() => {
    setActiveTab(initialTab)
  }, [initialTab])

  const loadProductsData = async () => {
    try {
      setLoadingProducts(true)
      const data = await getProducts()
      setProducts(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Error al cargar productos:', err)
    } finally {
      setLoadingProducts(false)
    }
  }

  const loadCategoriesData = async () => {
    try {
      const data = await getCategories()
      setCategories(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Error al cargar categorías:', err)
    }
  }

  const loadUsersData = async () => {
    try {
      setLoadingUsers(true)
      const data = await getUsers()
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Error al cargar usuarios:', err)
    } finally {
      setLoadingUsers(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      loadProductsData()
      loadCategoriesData()
      loadUsersData()
    }
  }, [isAuthenticated, isAdmin])

  const categoryOptions =
    categories.length > 0 ? categories.map((c) => c.name) : DEFAULT_CATEGORIES

  // ==========================================
  // OPERACIONES DE CATEGORÍAS
  // ==========================================
  const handleCreateCategory = async (e) => {
    e.preventDefault()
    if (!newCategoryName.trim()) return

    try {
      await createCategory(newCategoryName.trim())
      setNewCategoryName('')
      await loadCategoriesData()
      Swal.fire({
        title: 'Categoría creada',
        icon: 'success',
        timer: 1300,
        showConfirmButton: false
      })
    } catch (err) {
      Swal.fire({
        title: 'Error',
        text: err.response?.data?.message || 'No se pudo crear la categoría.',
        icon: 'error',
        confirmButtonColor: '#6741BE'
      })
    }
  }

  const handleDeleteCategory = async (cat) => {
    try {
      await deleteCategory(cat.id || cat._id)
      await loadCategoriesData()
    } catch (err) {
      Swal.fire({
        title: 'Error',
        text: err.response?.data?.message || 'No se pudo eliminar la categoría.',
        icon: 'error',
        confirmButtonColor: '#6741BE'
      })
    }
  }

  // ==========================================
  // OPERACIONES DE BEATS
  // ==========================================
  const handleCreateProduct = async (e) => {
    e.preventDefault()
    const form = e.target
    const name = form['prod-name'].value.trim()
    const price = form['prod-price'].value
    const stock = form['prod-stock']?.value
    const bpm = form['prod-bpm'].value
    const category = form['prod-category'].value
    const description = form['prod-description'].value.trim()
    const audioUrl = form['prod-audio']?.value || ''

    if (!newProductFile && !newProductImg) {
      Swal.fire({
        title: 'Imagen requerida',
        text: 'Por favor subí un archivo o ingresá una URL de portada.',
        icon: 'warning',
        confirmButtonColor: '#6741BE'
      })
      return
    }

    try {
      Swal.fire({ title: 'Creando beat...', didOpen: () => Swal.showLoading(), allowOutsideClick: false })

      const imageUrl =
        newProductImg && !newProductImg.startsWith('data:') && !newProductImg.startsWith('blob:')
          ? newProductImg
          : ''

      await createProduct(
        {
          name,
          price: Number(price),
          stock: stock ? Number(stock) : 10,
          bpm: bpm ? Number(bpm) : undefined,
          category,
          description,
          image: imageUrl,
          audioUrl
        },
        newProductFile
      )

      Swal.fire({
        title: '¡Beat creado!',
        text: `"${name}" fue guardado en MongoDB.`,
        icon: 'success',
        confirmButtonColor: '#6741BE'
      })

      form.reset()
      setNewProductImg('')
      setNewProductFile(null)
      await loadProductsData()
    } catch (err) {
      console.error('Error al crear beat:', err)
      Swal.fire({
        title: 'Error',
        text: err.response?.data?.message || err.message || 'No se pudo crear el beat.',
        icon: 'error',
        confirmButtonColor: '#6741BE'
      })
    }
  }

  const handleOpenEditProduct = (prod) => {
    setEditingProduct(prod)
    setEditProductImg(prod.image || '')
    setEditProductFile(null)
  }

  const handleSaveEditProduct = async (e) => {
    e.preventDefault()
    if (!editingProduct) return

    const form = e.target
    const name = form['edit-name'].value.trim()
    const price = form['edit-price'].value
    const stock = form['edit-stock']?.value
    const bpm = form['edit-bpm'].value
    const category = form['edit-category'].value
    const description = form['edit-description'].value.trim()
    const audioUrl = form['edit-audio']?.value || ''

    try {
      Swal.fire({ title: 'Guardando cambios...', didOpen: () => Swal.showLoading(), allowOutsideClick: false })

      const imageUrl =
        editProductImg && !editProductImg.startsWith('data:') && !editProductImg.startsWith('blob:')
          ? editProductImg
          : editingProduct.image

      await updateProduct(
        editingProduct.id || editingProduct._id,
        {
          name,
          price: Number(price),
          stock: stock ? Number(stock) : 10,
          bpm: bpm ? Number(bpm) : undefined,
          category,
          description,
          image: imageUrl,
          audioUrl
        },
        editProductFile
      )

      Swal.fire({
        title: '¡Beat actualizado!',
        text: `"${name}" fue modificado correctamente.`,
        icon: 'success',
        confirmButtonColor: '#6741BE'
      })

      setEditingProduct(null)
      setEditProductFile(null)
      await loadProductsData()
    } catch (err) {
      console.error('Error al editar beat:', err)
      Swal.fire({
        title: 'Error',
        text: err.response?.data?.message || err.message || 'Error al actualizar beat.',
        icon: 'error',
        confirmButtonColor: '#6741BE'
      })
    }
  }

  const handleDeleteProduct = (id, name) => {
    Swal.fire({
      title: '¿Desea eliminar el producto permanentemente?',
      text: `Se borrará "${name}" de la base de datos.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e74c3c',
      cancelButtonColor: '#6741BE',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'No, cancelar'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteProduct(id)
          Swal.fire({
            title: '¡Eliminado!',
            text: `"${name}" fue borrado.`,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          })
          await loadProductsData()
        } catch (err) {
          Swal.fire({
            title: 'Error',
            text: err.response?.data?.message || 'No se pudo eliminar.',
            icon: 'error',
            confirmButtonColor: '#6741BE'
          })
        }
      }
    })
  }

  // ==========================================
  // OPERACIONES DE USUARIOS
  // ==========================================
  const handleCreateUser = async (e) => {
    e.preventDefault()
    const form = e.target
    const name = form['user-name'].value.trim()
    const email = form['user-email'].value.trim()
    const password = form['user-pass'].value.trim()
    const role = form['user-role'].value
    const province = form['user-prov'].value
    const birthDate = form['user-birth'].value

    if (!name || !email || !password) {
      Swal.fire({
        title: 'Campos requeridos',
        text: 'Por favor completá nombre, email y contraseña.',
        icon: 'warning',
        confirmButtonColor: '#6741BE'
      })
      return
    }

    try {
      Swal.fire({ title: 'Registrando usuario...', didOpen: () => Swal.showLoading(), allowOutsideClick: false })

      const avatarUrl =
        newUserImg && !newUserImg.startsWith('data:') && !newUserImg.startsWith('blob:')
          ? newUserImg
          : '/assets/images/user2.png'

      await createUser(
        {
          name,
          email,
          password,
          role,
          province,
          birthDate,
          image: avatarUrl,
          avatar: avatarUrl
        },
        newUserFile
      )

      Swal.fire({
        title: '¡Usuario creado!',
        text: `"${name}" fue registrado en MongoDB.`,
        icon: 'success',
        confirmButtonColor: '#6741BE'
      })

      form.reset()
      setNewUserImg('')
      setNewUserFile(null)
      await loadUsersData()
    } catch (err) {
      console.error('Error al crear usuario:', err)
      Swal.fire({
        title: 'Error',
        text: err.response?.data?.message || err.message || 'No se pudo crear el usuario.',
        icon: 'error',
        confirmButtonColor: '#6741BE'
      })
    }
  }

  const handleOpenEditUser = (u) => {
    setEditingUser(u)
    setEditUserImg(u.image || u.avatar || '')
    setEditUserFile(null)
  }

  const handleSaveEditUser = async (e) => {
    e.preventDefault()
    if (!editingUser) return

    const form = e.target
    const name = form['edit-user-name'].value.trim()
    const email = form['edit-user-email'].value.trim()
    const password = form['edit-user-pass'].value.trim()
    const role = form['edit-user-role'].value
    const province = form['edit-user-prov'].value
    const birthDate = form['edit-user-birth'].value

    try {
      Swal.fire({ title: 'Guardando usuario...', didOpen: () => Swal.showLoading(), allowOutsideClick: false })

      const avatarUrl =
        editUserImg && !editUserImg.startsWith('data:') && !editUserImg.startsWith('blob:')
          ? editUserImg
          : editingUser.image || editingUser.avatar || '/assets/images/user2.png'

      await updateUser(
        editingUser.id || editingUser._id,
        {
          name,
          email,
          ...(password ? { password } : {}),
          role,
          province,
          birthDate,
          image: avatarUrl,
          avatar: avatarUrl
        },
        editUserFile
      )

      Swal.fire({
        title: '¡Usuario actualizado!',
        text: `Los datos de "${name}" fueron modificados.`,
        icon: 'success',
        confirmButtonColor: '#6741BE'
      })

      setEditingUser(null)
      setEditUserFile(null)
      await loadUsersData()
    } catch (err) {
      console.error('Error al editar usuario:', err)
      Swal.fire({
        title: 'Error',
        text: err.response?.data?.message || err.message || 'No se pudo actualizar.',
        icon: 'error',
        confirmButtonColor: '#6741BE'
      })
    }
  }

  const handleDeleteUser = (id, name) => {
    Swal.fire({
      title: '¿Desea eliminar el usuario permanentemente?',
      text: `Se borrará a "${name}" de la base de datos.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e74c3c',
      cancelButtonColor: '#6741BE',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'No, cancelar'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteUser(id)
          Swal.fire({
            title: '¡Eliminado!',
            text: `Usuario "${name}" borrado.`,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          })
          await loadUsersData()
        } catch (err) {
          Swal.fire({
            title: 'Error',
            text: err.response?.data?.message || 'No se pudo eliminar.',
            icon: 'error',
            confirmButtonColor: '#6741BE'
          })
        }
      }
    })
  }

  return (
    <main className="main-container">
      <section className="section-container admin-section">
        <h2>Panel de Administración</h2>

        {/* Pestañas de selección unificadas */}
        <div className="admin-header-actions" style={{ justifyContent: 'center', marginBottom: '36px' }}>
          <div className="admin-tabs">
            <button
              type="button"
              className={`admin-tab-btn ${activeTab === 'beats' ? 'active' : ''}`}
              onClick={() => setActiveTab('beats')}
            >
              <FaMusic /> Beats ({products.length})
            </button>
            <button
              type="button"
              className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              <FaUsers /> Usuarios ({users.length})
            </button>
          </div>
        </div>

        {/* ==================================================== */}
        {/* VISTA 1: ADMINISTRACIÓN DE BEATS Y CATEGORÍAS        */}
        {/* ==================================================== */}
        {activeTab === 'beats' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <h3 style={{ fontSize: '1.4rem' }}>Listado de Beats</h3>
              <span className="api-badge connected">
                <span className="api-badge-dot"></span> MongoDB + Cloudinary
              </span>
            </div>

            {loadingProducts ? (
              <Loader message="Cargando beats..." />
            ) : (
              <ProductTable
                products={products}
                onEdit={handleOpenEditProduct}
                onDelete={handleDeleteProduct}
              />
            )}

            {/* Gestión rápida de Categorías */}
            <div style={{ marginTop: '40px', padding: '20px', background: 'var(--color-bg-alt)', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <FaTags style={{ color: 'var(--color-primary)' }} /> Categorías ({categories.length})
              </h3>
              <form onSubmit={handleCreateCategory} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
                <input
                  type="text"
                  placeholder="Nueva categoría (ej: Lo-Fi)"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  style={{ flex: 1, minWidth: '200px', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--color-border)' }}
                />
                <button type="submit" className="btn btn-primary">
                  <FaPlus style={{ marginRight: '4px' }} /> Agregar categoría
                </button>
              </form>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {categories.map((cat) => (
                  <span
                    key={cat.id || cat._id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: '#fff',
                      border: '1px solid var(--color-border)',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      fontWeight: 600
                    }}
                  >
                    {cat.name}
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat)}
                      style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontWeight: 800 }}
                      title="Eliminar categoría"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Formulario Agregar Beat */}
            <h2 style={{ marginTop: '56px' }}>Agregar Beat</h2>
            <form className="admin-form" onSubmit={handleCreateProduct}>
              <h3>Nuevo beat</h3>

              <div className="form-group">
                <label htmlFor="prod-name">Nombre del beat *</label>
                <input type="text" id="prod-name" name="prod-name" placeholder="Ej: Boombap Classic" required />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="prod-price">Precio ($ ARS) *</label>
                  <input type="number" id="prod-price" name="prod-price" placeholder="85000" required />
                </div>
                <div className="form-group">
                  <label htmlFor="prod-stock">Stock *</label>
                  <input type="number" id="prod-stock" name="prod-stock" defaultValue="10" min="0" required />
                </div>
                <div className="form-group">
                  <label htmlFor="prod-bpm">BPM (Tempo)</label>
                  <input type="number" id="prod-bpm" name="prod-bpm" placeholder="92" />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="prod-category">Género *</label>
                <select id="prod-category" name="prod-category" required>
                  <option value="">Seleccioná un género</option>
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="prod-description">Descripción *</label>
                <textarea
                  id="prod-description"
                  name="prod-description"
                  rows="4"
                  placeholder="Descripción del beat..."
                  required
                ></textarea>
              </div>

              <ImageUploadField
                label="Portada del beat (Subir archivo a Cloudinary o URL) *"
                value={newProductImg}
                onChange={(val) => setNewProductImg(val)}
                onFileChange={(file) => setNewProductFile(file)}
                shape="square"
              />

              <div className="form-group">
                <label htmlFor="prod-audio">URL del Audio (audioUrl / mp3 / wav)</label>
                <input
                  type="url"
                  id="prod-audio"
                  name="prod-audio"
                  placeholder="https://ejemplo.com/audio.mp3"
                />
              </div>

              <button type="submit" className="submit-btn">
                <FaPlus style={{ marginRight: '6px' }} /> Guardar beat
              </button>
            </form>
          </div>
        )}

        {/* ==================================================== */}
        {/* VISTA 2: ADMINISTRACIÓN DE USUARIOS                   */}
        {/* ==================================================== */}
        {activeTab === 'users' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <h3 style={{ fontSize: '1.4rem' }}>Listado de Usuarios</h3>
              <span className="api-badge connected">
                <span className="api-badge-dot"></span> MongoDB + JWT
              </span>
            </div>

            {loadingUsers ? (
              <Loader message="Cargando usuarios..." />
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Avatar</th>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Rol</th>
                      <th>Provincia</th>
                      <th>Nacimiento</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', padding: '24px' }}>
                          No hay usuarios registrados.
                        </td>
                      </tr>
                    ) : (
                      users.map((u) => {
                        const avatarSrc = u.image || u.avatar || '/assets/images/user2.png'
                        return (
                          <tr key={u.id || u._id}>
                            <td>
                              <img
                                src={avatarSrc}
                                alt={u.name}
                                className="nav-avatar-circular"
                                style={{ width: '40px', height: '40px' }}
                                onError={(e) => {
                                  e.target.onerror = null
                                  e.target.src = '/assets/images/user2.png'
                                }}
                              />
                            </td>
                            <td><strong>{u.name || u.fullname}</strong></td>
                            <td>{u.email}</td>
                            <td>
                              <span
                                className="card-category"
                                style={{
                                  position: 'static',
                                  display: 'inline-block',
                                  background: u.role === 'admin' ? '#6741BE' : '#2c3e50'
                                }}
                              >
                                {u.role || 'client'}
                              </span>
                            </td>
                            <td>{u.province || 'N/A'}</td>
                            <td>{u.birthDate || u.birthdate || 'N/A'}</td>
                            <td>
                              <div className="action-btns">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditUser(u)}
                                  className="btn btn-edit"
                                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                >
                                  <FaEdit /> Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUser(u.id || u._id, u.name || u.fullname)}
                                  className="btn btn-delete"
                                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                >
                                  <FaTrash /> Borrar
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Formulario Crear Usuario */}
            <h2 style={{ marginTop: '56px' }}>Crear Usuario</h2>
            <form className="admin-form" onSubmit={handleCreateUser}>
              <h3>Nuevo usuario</h3>

              <div className="form-group">
                <label htmlFor="user-name">Nombre completo *</label>
                <input type="text" id="user-name" name="user-name" placeholder="Juan Pérez" required />
              </div>

              <ImageUploadField
                label="Foto de perfil (Subir archivo a Cloudinary o URL)"
                value={newUserImg}
                onChange={(val) => setNewUserImg(val)}
                onFileChange={(file) => setNewUserFile(file)}
                shape="circle"
              />

              <div className="form-group">
                <label htmlFor="user-email">Correo electrónico *</label>
                <input type="email" id="user-email" name="user-email" placeholder="tu@email.com" required />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="user-pass">Contraseña *</label>
                  <input type="password" id="user-pass" name="user-pass" placeholder="Mínimo 4 caracteres" required />
                </div>
                <div className="form-group">
                  <label htmlFor="user-role">Rol *</label>
                  <select id="user-role" name="user-role" defaultValue="client">
                    <option value="client">client</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="user-birth">Fecha de nacimiento</label>
                  <input type="date" id="user-birth" name="user-birth" />
                </div>
                <div className="form-group">
                  <label htmlFor="user-prov">Provincia</label>
                  <select id="user-prov" name="user-prov">
                    <option value="">Seleccionar</option>
                    <option value="buenos-aires">Buenos Aires</option>
                    <option value="caba">CABA</option>
                    <option value="cordoba">Córdoba</option>
                    <option value="santa-fe">Santa Fe</option>
                    <option value="mendoza">Mendoza</option>
                    <option value="tucuman">Tucumán</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="submit-btn">
                <FaPlus style={{ marginRight: '6px' }} /> Crear usuario
              </button>
            </form>
          </div>
        )}

        {/* ==================================================== */}
        {/* MODAL EMERGENTE DE EDICIÓN DE BEAT                   */}
        {/* ==================================================== */}
        {editingProduct && (
          <div className="modal-overlay" style={{ display: 'flex' }} onClick={() => setEditingProduct(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="modal-close"
                onClick={() => setEditingProduct(null)}
                aria-label="Cerrar modal"
              >
                ✕
              </button>

              <h3>Editar Beat</h3>

              <form className="admin-form modal-form" onSubmit={handleSaveEditProduct}>
                <div className="form-group">
                  <label htmlFor="edit-name">Nombre del beat</label>
                  <input
                    type="text"
                    id="edit-name"
                    name="edit-name"
                    defaultValue={editingProduct.name}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="edit-price">Precio ($ ARS)</label>
                    <input
                      type="number"
                      id="edit-price"
                      name="edit-price"
                      defaultValue={editingProduct.price}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-stock">Stock</label>
                    <input
                      type="number"
                      id="edit-stock"
                      name="edit-stock"
                      defaultValue={editingProduct.stock ?? 10}
                      min="0"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-bpm">BPM</label>
                    <input
                      type="number"
                      id="edit-bpm"
                      name="edit-bpm"
                      defaultValue={editingProduct.bpm || ''}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-category">Género</label>
                  <select
                    id="edit-category"
                    name="edit-category"
                    defaultValue={editingProduct.category || 'Hip Hop'}
                  >
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-description">Descripción</label>
                  <textarea
                    id="edit-description"
                    name="edit-description"
                    rows="3"
                    defaultValue={editingProduct.description}
                    required
                  ></textarea>
                </div>

                <ImageUploadField
                  label="Portada (Subir archivo a Cloudinary o URL)"
                  value={editProductImg}
                  onChange={(val) => setEditProductImg(val)}
                  onFileChange={(file) => setEditProductFile(file)}
                  shape="square"
                />

                <div className="form-group">
                  <label htmlFor="edit-audio">URL del Audio (audioUrl)</label>
                  <input
                    type="url"
                    id="edit-audio"
                    name="edit-audio"
                    defaultValue={editingProduct.audioUrl || editingProduct.audrioUrl || ''}
                    placeholder="https://ejemplo.com/beat.mp3"
                  />
                </div>

                <div className="modal-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <FaSave /> Guardar cambios
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingProduct(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* MODAL EMERGENTE DE EDICIÓN DE USUARIO                */}
        {/* ==================================================== */}
        {editingUser && (
          <div className="modal-overlay" style={{ display: 'flex' }} onClick={() => setEditingUser(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="modal-close"
                onClick={() => setEditingUser(null)}
                aria-label="Cerrar modal"
              >
                ✕
              </button>

              <h3>Editar Usuario</h3>

              <form className="admin-form modal-form" onSubmit={handleSaveEditUser}>
                <div className="form-group">
                  <label htmlFor="edit-user-name">Nombre completo</label>
                  <input
                    type="text"
                    id="edit-user-name"
                    name="edit-user-name"
                    defaultValue={editingUser.name || editingUser.fullname}
                    required
                  />
                </div>

                <ImageUploadField
                  label="Foto de perfil (Subir archivo a Cloudinary o URL)"
                  value={editUserImg}
                  onChange={(val) => setEditUserImg(val)}
                  onFileChange={(file) => setEditUserFile(file)}
                  shape="circle"
                />

                <div className="form-group">
                  <label htmlFor="edit-user-email">Correo electrónico</label>
                  <input
                    type="email"
                    id="edit-user-email"
                    name="edit-user-email"
                    defaultValue={editingUser.email}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="edit-user-pass">Nueva contraseña (opcional)</label>
                    <input
                      type="password"
                      id="edit-user-pass"
                      name="edit-user-pass"
                      placeholder="Dejar vacío para mantener"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-user-role">Rol</label>
                    <select
                      id="edit-user-role"
                      name="edit-user-role"
                      defaultValue={editingUser.role || 'client'}
                    >
                      <option value="client">client</option>
                      <option value="admin">admin</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="edit-user-birth">Fecha de nacimiento</label>
                    <input
                      type="date"
                      id="edit-user-birth"
                      name="edit-user-birth"
                      defaultValue={editingUser.birthDate || editingUser.birthdate || ''}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-user-prov">Provincia</label>
                    <select
                      id="edit-user-prov"
                      name="edit-user-prov"
                      defaultValue={editingUser.province || ''}
                    >
                      <option value="">Seleccionar</option>
                      <option value="buenos-aires">Buenos Aires</option>
                      <option value="caba">CABA</option>
                      <option value="cordoba">Córdoba</option>
                      <option value="santa-fe">Santa Fe</option>
                      <option value="mendoza">Mendoza</option>
                      <option value="tucuman">Tucumán</option>
                    </select>
                  </div>
                </div>

                <div className="modal-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <FaSave /> Guardar cambios
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingUser(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

export default Admin
