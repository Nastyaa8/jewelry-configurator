import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { API_URL } from '../api.js';
import { ALL_NEW_COLLECTION_PRODUCTS } from '../data/newCollection.js';

const DETAIL_ZOOM_SCALE = 1.3;
const DEFAULT_SIZES = ['16', '17', '18', '19', '20'];

function resolveImageUrl(src) {
  const value = String(src || '').trim();
  if (!value) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(value)) return value;

  const normalizedPath = value.startsWith('/') ? value : `/${value}`;

  // К загруженным через multer файлам (/uploads/...) приклеиваем адрес бэкенда
  if (/^\/uploads(\/|$)/i.test(normalizedPath)) {
    const base = String(API_URL || '').replace(/\/+$/, '');
    return base ? `${base}${normalizedPath}` : normalizedPath;
  }

  // Остальные локальные пути (например, /images/... из public/) оставляем на фронтенде
  return normalizedPath;
}

function findFallbackProduct(productId, suppliedProduct) {
  const candidates = [...ALL_NEW_COLLECTION_PRODUCTS, suppliedProduct].filter(Boolean);
  return candidates.find(item =>
    [item._id, item.id, item.slug, item.sku].filter(Boolean).some(value => String(value) === String(productId))
  ) || null;
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const stateProduct = location.state?.product;
  const initialProduct = findFallbackProduct(id, stateProduct);

  const [product, setProduct] = useState(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const [selectedSize, setSelectedSize] = useState('17');
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);
  const [poppingFav, setPoppingFav] = useState(false);
  const imageBoxRef = useRef(null);

  const isFav = product?._id ? isFavorite(product._id) : false;

  useEffect(() => {
    const currentStateProduct = location.state?.product;
    const backupProduct = findFallbackProduct(id, currentStateProduct);

    setActiveImage(0);
    setAdded(false);

    if (backupProduct) {
      setProduct(backupProduct);
      const sizes = Array.isArray(backupProduct.sizes) && backupProduct.sizes.length > 0
        ? backupProduct.sizes.map(String)
        : DEFAULT_SIZES;
      setSelectedSize(sizes[0]);
      setLoading(false);
    } else {
      setLoading(true);
    }

    axios.get(`${API_URL}/api/products`)
      .then(response => {
        if (response.data?.success && Array.isArray(response.data.data)) {
          const found = response.data.data.find(p =>
            [p._id, p.id, p.slug, p.sku].filter(Boolean).some(value => String(value) === String(id))
          );
          const resolved = found || backupProduct || null;
          setProduct(resolved);
          if (resolved) {
            const sizes = Array.isArray(resolved.sizes) && resolved.sizes.length > 0
              ? resolved.sizes.map(String)
              : DEFAULT_SIZES;
            setSelectedSize(prev => (sizes.includes(prev) ? prev : sizes[0]));
          }
        } else {
          setProduct(backupProduct || null);
        }
      })
      .catch(err => {
        console.error('Ошибка загрузки товара:', err);
        setProduct(backupProduct || null);
      })
      .finally(() => setLoading(false));
  }, [id, location.state]);

  const resetZoom = (el) => {
    if (!el) return;
    el.style.setProperty('--zoom-x', '0px');
    el.style.setProperty('--zoom-y', '0px');
  };

  const handleMouseMove = (e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const normX = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
    const normY = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));

    const maxShiftX = (rect.width * (DETAIL_ZOOM_SCALE - 1)) / 2;
    const maxShiftY = (rect.height * (DETAIL_ZOOM_SCALE - 1)) / 2;

    const translateX = -normX * 2 * maxShiftX;
    const translateY = -normY * 2 * maxShiftY;

    el.style.setProperty('--zoom-x', `${translateX.toFixed(1)}px`);
    el.style.setProperty('--zoom-y', `${translateY.toFixed(1)}px`);
  };

  const handleMouseLeave = (e) => {
    resetZoom(e.currentTarget);
  };

  const handleSelectThumbnail = (idx) => {
    setActiveImage(idx);
    resetZoom(imageBoxRef.current);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/catalog');
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, { size: activeSize });
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
    }, 1200);
  };

  const handleToggleFavorite = () => {
    if (!product?._id) return;
    const willBeFavorite = !isFav;
    toggleFavorite(product._id);

    if (willBeFavorite) {
      setPoppingFav(true);
      window.setTimeout(() => {
        setPoppingFav(false);
      }, 380);
    }
  };

  if (loading) {
    return (
      <main className="product-detail-page">
        <div style={{ maxWidth: '1140px', margin: '0 auto' }}>
          <p style={{ color: 'var(--muted)' }}>Загрузка украшения...</p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="product-detail-page">
        <div style={{ maxWidth: '1140px', margin: '0 auto' }}>
          <button type="button" onClick={handleBack} className="product-detail-back-btn">
            ← Назад
          </button>
          <p style={{ color: 'var(--muted)', marginBottom: '20px' }}>Товар не найден</p>
          <button
            type="button"
            onClick={() => navigate('/catalog')}
            className="catalog-minimal-btn"
          >
            В каталог →
          </button>
        </div>
      </main>
    );
  }

  const sizes = Array.isArray(product.sizes) && product.sizes.length > 0
    ? product.sizes.map(String)
    : DEFAULT_SIZES;
  const activeSize = sizes.includes(selectedSize) ? selectedSize : sizes[0];
  const formattedPrice = (Number(product.price) || 0).toLocaleString('ru-RU');
  const articleCode = String(product._id || '').slice(-6).toUpperCase();
  const mainImageSrc = resolveImageUrl(product.images?.[activeImage] || product.images?.[0] || '');

  return (
    <main className="product-detail-page">
      <div style={{ maxWidth: '1140px', margin: '0 auto' }}>
        <button type="button" onClick={handleBack} className="product-detail-back-btn">
          ← Назад
        </button>

        <div className="product-detail-layout">
          <div>
            <div
              ref={imageBoxRef}
              className="product-detail-main-image"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              {mainImageSrc ? (
                <img
                  src={mainImageSrc}
                  alt={product.title}
                  className="product-detail-image"
                />
              ) : (
                <div className="catalog-media-placeholder" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span>ADAMAS</span>
                  <small>Фото скоро появится</small>
                </div>
              )}
              <span className="product-stock-badge">В наличии</span>
            </div>

            {product.images?.length > 1 && (
              <div className="product-detail-thumbs">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectThumbnail(idx)}
                    className={`product-detail-thumb ${activeImage === idx ? 'is-selected' : ''}`}
                    aria-label={`Ракурс ${idx + 1}`}
                  >
                    <img src={resolveImageUrl(img)} alt={`${product.title} — ракурс ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="product-detail-info">
            <div className="product-detail-meta">
              {[product.metal, product.gem || product.stone].filter(Boolean).join(' · ')}
            </div>

            <h1 className="product-detail-title">{product.title}</h1>

            {articleCode && (
              <span className="product-detail-sku">Артикул: {articleCode}</span>
            )}

            <div className="product-detail-price">{formattedPrice} ₽</div>

            <p className="product-detail-desc">
              {product.description} Каждое украшение сопровождается сертификатом подлинности ювелирного дома Adamas.
            </p>

            <div className="catalog-size-picker">
              <span className="catalog-size-label">Размер</span>
              <div className="catalog-size-list">
                {sizes.map(size => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`catalog-size-btn ${activeSize === size ? 'is-selected' : ''}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="product-detail-actions">
              <button
                type="button"
                onClick={handleAddToCart}
                className={`product-detail-cart-btn ${added ? 'is-added' : ''}`}
              >
                {added ? 'Добавлено ✓' : 'Добавить в корзину'}
              </button>

              <button
                type="button"
                onClick={handleToggleFavorite}
                className={`product-detail-fav-btn ${isFav ? 'is-active' : ''} ${poppingFav ? 'is-popping' : ''}`}
                title={isFav ? 'Убрать из списка желаний' : 'Сохранить'}
                aria-label={isFav ? 'Убрать из списка желаний' : 'Сохранить'}
                aria-pressed={isFav}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill={isFav ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 20.5C12 20.5 3.5 15.1 3.5 8.8C3.5 5.9 5.7 3.8 8.4 3.8C10.1 3.8 11.4 4.6 12 5.8C12.6 4.6 13.9 3.8 15.6 3.8C18.3 3.8 20.5 5.9 20.5 8.8C20.5 15.1 12 20.5 12 20.5Z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}