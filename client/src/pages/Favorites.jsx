import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { API_URL } from '../api.js';
import { FALLBACK_NEW_COLLECTION } from '../data/newCollection.js';

const PRODUCTS_URL = `${API_URL}/api/products`;
const DEFAULT_SIZES = ['16', '17', '18', '19'];
const ZOOM_SCALE = 1.3;

function mergeWithFallback(apiList = []) {
  const map = new Map();
  apiList.forEach(item => {
    if (item?._id) map.set(String(item._id), item);
  });
  FALLBACK_NEW_COLLECTION.forEach(item => {
    if (item?._id && !map.has(String(item._id))) {
      map.set(String(item._id), item);
    }
  });
  return Array.from(map.values());
}

export default function Favorites() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [addedId, setAddedId] = useState(null);
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);

    axios.get(PRODUCTS_URL)
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
            ? data
            : [];
        setProducts(mergeWithFallback(list));
      })
      .catch(err => {
        console.error('Ошибка загрузки избранного:', err);
        if (active) {
          setProducts(FALLBACK_NEW_COLLECTION);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const favorites = products.filter(product =>
    favoriteIds.some(favId => String(favId) === String(product._id))
  );

  const handleSizeSelect = (productId, size) => {
    setSelectedSizes(prev => ({ ...prev, [productId]: size }));
  };

  const handleMouseMove = (e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const normX = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
    const normY = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));

    const maxShiftX = (rect.width * (ZOOM_SCALE - 1)) / 2;
    const maxShiftY = (rect.height * (ZOOM_SCALE - 1)) / 2;

    const translateX = -normX * 2 * maxShiftX;
    const translateY = -normY * 2 * maxShiftY;

    el.style.setProperty('--zoom-x', `${translateX.toFixed(1)}px`);
    el.style.setProperty('--zoom-y', `${translateY.toFixed(1)}px`);
  };

  const handleMouseLeave = (e) => {
    const el = e.currentTarget;
    el.style.setProperty('--zoom-x', '0px');
    el.style.setProperty('--zoom-y', '0px');
  };

  const handleAddToCart = (product, size) => {
    addItem(product, { size });
    setAddedId(product._id);
    window.setTimeout(() => {
      setAddedId(prev => (prev === product._id ? null : prev));
    }, 1200);
  };

  const openProduct = (product) => {
    navigate(`/catalog/${product._id}`, { state: { product } });
  };

  return (
    <main className="catalog-page">
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div className="catalog-header">
          <div>
            <span className="catalog-eyebrow">Главная / Избранное</span>
            <h1 className="catalog-title">Избранное</h1>
            <p className="catalog-subtitle">
              {favorites.length > 0
                ? `Сохранено украшений: ${favorites.length}`
                : 'Ваша личная подборка понравившихся изделий'}
            </p>
          </div>

          {favorites.length > 0 && (
            <button
              type="button"
              onClick={() => navigate('/catalog')}
              className="catalog-minimal-btn"
            >
              Продолжить выбор →
            </button>
          )}
        </div>

        {loading ? (
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginTop: '60px' }}>
            Загрузка избранного…
          </p>
        ) : favorites.length === 0 ? (
          <section className="favorites-empty">
            <p className="favorites-empty__text">В избранном пока нет украшений.</p>
            <button
              type="button"
              onClick={() => navigate('/catalog')}
              className="catalog-minimal-btn"
            >
              Перейти в каталог →
            </button>
          </section>
        ) : (
          <div className="catalog-grid">
            {favorites.map(product => {
              const sizes = Array.isArray(product.sizes) && product.sizes.length > 0
                ? product.sizes.map(String)
                : DEFAULT_SIZES;
              const activeSize = selectedSizes[product._id] || sizes[0];
              const primaryImage = product.images?.[0] || '';
              const secondaryImage = product.images?.[1] || '';
              const formattedPrice = (Number(product.price) || 0).toLocaleString('ru-RU');
              const isAdded = addedId === product._id;

              return (
                <article key={product._id} className="catalog-card">
                  <div
                    className="catalog-product-media"
                    onClick={() => openProduct(product)}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                  >
                    {primaryImage ? (
                      <>
                        <img
                          src={primaryImage}
                          alt={product.title}
                          loading="lazy"
                          className="catalog-product-image catalog-product-image-primary"
                        />
                        {secondaryImage && (
                          <img
                            src={secondaryImage}
                            alt={`${product.title} — другой ракурс`}
                            loading="lazy"
                            className="catalog-product-image catalog-product-image-secondary"
                          />
                        )}
                      </>
                    ) : (
                      <div className="catalog-media-placeholder">
                        <span>ADAMAS</span>
                        <small>Фото скоро появится</small>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(product._id);
                      }}
                      className="catalog-fav-btn is-active"
                      title="Убрать из списка желаний"
                      aria-label="Убрать из списка желаний"
                      aria-pressed="true"
                    >
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        stroke="currentColor"
                        strokeWidth="1.35"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 20.5C12 20.5 3.5 15.1 3.5 8.8C3.5 5.9 5.7 3.8 8.4 3.8C10.1 3.8 11.4 4.6 12 5.8C12.6 4.6 13.9 3.8 15.6 3.8C18.3 3.8 20.5 5.9 20.5 8.8C20.5 15.1 12 20.5 12 20.5Z" />
                      </svg>
                    </button>
                  </div>

                  <div className="catalog-card__body">
                    <div>
                      <div className="catalog-card__meta">
                        {[product.metal, product.gem || product.stone].filter(Boolean).join(' · ')}
                      </div>

                      <h2
                        className="catalog-card__title"
                        onClick={() => openProduct(product)}
                      >
                        {product.title}
                      </h2>

                      <p className="catalog-card__desc">
                        {product.description}
                      </p>
                    </div>

                    <div>
                      <div className="catalog-size-picker">
                        <span className="catalog-size-label">Размер</span>
                        <div className="catalog-size-list">
                          {sizes.map(size => (
                            <button
                              key={size}
                              type="button"
                              onClick={() => handleSizeSelect(product._id, size)}
                              className={`catalog-size-btn ${activeSize === size ? 'is-selected' : ''}`}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="catalog-price-row">
                        <div>
                          <span className="catalog-price-caption">Цена</span>
                          <span className="catalog-price-value">{formattedPrice} ₽</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product, activeSize)}
                          className={`catalog-add-button ${isAdded ? 'is-added' : ''}`}
                        >
                          {isAdded ? 'Добавлено ✓' : 'В корзину'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}