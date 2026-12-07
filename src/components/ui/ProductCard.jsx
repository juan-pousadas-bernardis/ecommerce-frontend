// src/components/ui/ProductCard.jsx
import React, { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useOrder } from '../../context/OrderContext'
import { FaBolt, FaEye, FaCartPlus, FaVolumeUp } from 'react-icons/fa'

const ProductCard = ({ product }) => {
  const { addItemToCart, openCart } = useOrder()
  const { id, _id, name, price, description, image, category, bpm, audioUrl, audrioUrl } = product
  const productId = id || _id
  const audioSrc = audioUrl || audrioUrl

  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const handleMouseEnter = () => {
    if (audioSrc && audioRef.current) {
      audioRef.current.currentTime = 0
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false)
        })
    }
  }

  const handleMouseLeave = () => {
    if (audioSrc && audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      setIsPlaying(false)
    }
  }

  const handleQuickAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addItemToCart(product)
  }

  const handleBuyDirectly = (e) => {
    e.preventDefault()
    addItemToCart(product)
    openCart()
  }

  const handleImageError = (e) => {
    e.target.onerror = null
    e.target.src = '/assets/images/products/ref_img.jpg'
  }

  const formattedPrice = `$${Number(price || 0).toLocaleString('es-AR')}`

  return (
    <div
      className="card"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {audioSrc && (
        <audio ref={audioRef} src={audioSrc} preload="none" />
      )}

      <div className="card-header">
        <img
          src={image || '/assets/images/products/ref_img.jpg'}
          alt={name}
          onError={handleImageError}
          loading="lazy"
        />
        {category && <span className="card-category">{category}</span>}
        {bpm && <span className="card-bpm-tag">{bpm} BPM</span>}

        <button
          type="button"
          className="card-quick-cart-btn"
          onClick={handleQuickAdd}
          title="Añadir beat al carrito (+)"
          aria-label="Añadir al carrito"
        >
          <FaCartPlus />
        </button>
      </div>

      <div className="card-body">
        <h3>{name}</h3>
        <p>{description}</p>

        {isPlaying && (
          <div className="audio-preview-indicator">
            <FaVolumeUp />
            <span>Escuchando demo...</span>
            <div className="equalizer-wave">
              <span className="equalizer-bar"></span>
              <span className="equalizer-bar"></span>
              <span className="equalizer-bar"></span>
              <span className="equalizer-bar"></span>
            </div>
          </div>
        )}

        <div className="card-price">{formattedPrice}</div>

        <div className="card-actions">
          <button
            type="button"
            onClick={handleBuyDirectly}
            className="btn btn-primary"
            title="Agregar y abrir carrito para pagar"
          >
            <FaBolt /> Comprar
          </button>

          <Link
            to={`/products/${productId}`}
            className="btn btn-secondary"
            title="Ver detalles"
          >
            <FaEye /> Ver más
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ProductCard
