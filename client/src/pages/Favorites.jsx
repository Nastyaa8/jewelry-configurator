import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../api.js';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { FALLBACK_NEW_COLLECTION } from '../data/newCollection.js';

function HeartIcon({ filled }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M12 20.4l-1.45-1.32C5.4 14.36 2 11.28 2 7.5 2 4.42 4.42 2 7.5 2c1.74 0 3.41.81 4.5 2.09C13.09 2.81 14.76 2 16.5 2 19.58 2 22 4.42 22 7.5c0 3.78-3.4 6.86-8.55 11.54L12 20.4z" />
    </svg>
  );
}

export default function Favorites() {
  const navigate = useNavigate();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { addItem } = useCart();

  const [allProducts, setAllProducts] = useState(FALLBACK_NEW_COLLECTION);
  const [loading, setLoading] = useState(true);
  const [poppingId, setPoppingId] = useState(null);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        const res = await axios.get(`${API_URL}/api/products`);
        if (!isMounted) return;
        const apiProducts = Array.isArray(res.data?.data) ? res.data.data : [];
        if (apiProducts.length > 0) {
          const mergedMap = new Map();
          FALLBACK_NEW_COLLECTION.forEach(item => mergedMap.set(String(item._id), item));
          apiProducts.forEach(item => mergedMap.set(String(item._id), item));
          setAllProducts(Array.from(mergedMap.values()));
        }
      } catch {
        // Оставляем локальный список при недоступности API
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  const wishlistProducts = useMemo(() => {
    const idSet = new Set(favoriteIds.map(String));
    return allProducts.filter(product => idSet.has(String(product._id)));
  }, [allProducts, favoriteIds]);

  const handleToggleFavorite = (e, id) => {
    e.stopPropagation();
    const strId = String(id);
    setPoppingId(strId);
    toggleFavorite(strId);
    window.setTimeout(() => {
      setPoppingId(prev => (prev === strId ? null : prev));
    }, 380);
  };

  const handleMoveToCart = (product) => {
    const strId = String(product._id);
    const defaultSize =
      Array.isArray(product.sizes) && product.sizes.length > 0
        ? String(product.sizes[0])
        : '17';

    addItem(product, { size: defaultSize });
    setAddedId(strId);
    window.setTimeout(() => {
      setAddedId(prev => (prev === strId ? null : prev));
    }, 800);
  };

  const handleMoveAllToCart = () => {
    wishlistProducts.forEach(product => handleMoveToCart(product));
  };

  return (
    <main className="wishlist-page">
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/catalog'))}
        className="wishlist-back-btn"
      >
        ← Назад
      </button>

      <header className="wishlist-hero">
        <div>
          <span className="wishlist-eyebrow">Избранное · Adamas Privé</span>
          <h1 className="wishlist-title">Список желаний</h1>
          <p className="wishlist-subtitle">
            Ваша персональная ювелирная подборка. При добавлении украшения в корзину оно автоматически перемещается из избранного.
          </p>
        </div>

        <div className="wishlist-hero-actions">
          <span className="wishlist-count-badge">
            Изделий: {wishlistProducts.length}
          </span>
          {wishlistProducts.length > 1 && (
            <button
              type="button"
              onClick={handleMoveAllToCart}
              className="wishlist-add-all-btn"
            >
              Перенести всё в корзину
            </button>
          )}
        </div>
      </header>

      {loading && wishlistProducts.length === 0 ? (
        <p style={{ color: 'var(--muted)', fontSize: '13px' }}>Загружаем сохранённые украшения…</p>
      ) : wishlistProducts.length === 0 ? (
        <section className="wishlist-empty">
          <span className="wishlist-eyebrow">Ваша подборка пуста</span>
          <h2>Сохраняйте украшения, которые вдохновляют</h2>
          <p>
            Нажмите на символ сердца в каталоге или на странице изделия, чтобы добавить его в личный список желаний.
          </p>
          <button
            type="button"
            onClick={() => navigate('/catalog')}
            className="catalog-minimal-btn"
          >
            Перейти в каталог →
          </button>
        </section>
      ) : (
        <section className="catalog-grid">
          {wishlistProducts.map(product => {
            const strId = String(product._id);
            const primaryImage = product.images?.[0];
            const isPopping = poppingId === strId;
            const isAdded = addedId === strId;

            return (
              <article key={strId} className="catalog-card">
                <div
                  className="catalog-product-media"
                  onClick={() => navigate(`/catalog/${strId}`, { state: { product } })}
                >
                  <button
                    type="button"
                    onClick={(e) => handleToggleFavorite(e, strId)}
                    className={`catalog-fav-btn is-active ${isPopping ? 'is-popping' : ''}`}
                    title="Убрать из избранного"
                    aria-label="Убрать из избранного"
                  >
                    <HeartIcon filled />
                  </button>

                  {primaryImage ? (
                    <img
                      src={primaryImage}
                      alt={product.title}
                      className="catalog-product-image catalog-product-image-primary"
                    />
                  ) : (
                    <div
                      className="catalog-media-placeholder"
                      style={{ background: product.imageBg || undefined }}
                    >
                      <span>ADAMAS</span>
                      <small>{[product.metal, product.gem].filter(Boolean).join(' · ')}</small>
                    </div>
                  )}
                </div>

                <div className="catalog-card__body">
                  <div>
                    <div className="catalog-card__meta">
                      {[product.metal, product.gem].filter(Boolean).join(' · ') || 'Ювелирное изделие'}
                    </div>
                    <h2
                      className="catalog-card__title"
                      onClick={() => navigate(`/catalog/${strId}`, { state: { product } })}
                    >
                      {product.title}
                    </h2>
                    {product.description && (
                      <p className="catalog-card__desc">{product.description}</p>
                    )}
                  </div>

                  <div className="catalog-price-row">
                    <div>
                      <span className="catalog-price-caption">Стоимость</span>
                      <span className="catalog-price-value">
                        {(Number(product.price) || 0).toLocaleString('ru-RU')} ₽
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleMoveToCart(product)}
                      className={`catalog-add-button ${isAdded ? 'is-added' : ''}`}
                    >
                      {isAdded ? 'Добавлено ✓' : 'В корзину'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}