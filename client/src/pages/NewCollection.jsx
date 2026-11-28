import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { API_URL } from '../api.js';
import { WINTER_COLLECTIONS, FALLBACK_NEW_COLLECTION } from '../data/newCollection.js';
const TIFFANY = {
  primary: '#5CA9A1',
  primaryHover: '#4C968E',
  dark: '#235E58',
  softBg: '#EEF7F6',
  softBorder: '#CBE4E1',
  text: '#1D3B38'
};

const ZOOM_SCALE = 1.3;





const CATEGORIES = [
  { id: 'all', label: 'Все изделия' },
  { id: 'rings', label: 'Кольца' },
  { id: 'earrings', label: 'Серьги' },
  { id: 'necklaces', label: 'Колье и подвески' },
  { id: 'bracelets', label: 'Браслеты' }
];

function isNewCollectionItem(item) {
  return Boolean(
    item?.isNew ||
    item?.newCollection ||
    item?.collection === 'new' ||
    item?.collectionSlug ||
    item?.tags?.includes?.('new')
  );
}

export default function NewCollection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCollection, setSelectedCollection] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSizes, setSelectedSizes] = useState({});
  const [poppingFavId, setPoppingFavId] = useState(null);

  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    let active = true;

    const fetchNewProducts = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/products`);
        const list = Array.isArray(response.data?.data)
          ? response.data.data
          : Array.isArray(response.data)
            ? response.data
            : [];

        const fromApi = list.filter(isNewCollectionItem);
        if (active) {
          setProducts(fromApi.length > 0 ? [...fromApi, ...FALLBACK_NEW_COLLECTION] : FALLBACK_NEW_COLLECTION);
        }
      } catch (error) {
        console.error('Ошибка загрузки новой коллекции:', error);
        if (active) {
          setProducts(FALLBACK_NEW_COLLECTION);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchNewProducts();
    return () => { active = false; };
  }, []);

  const filteredProducts = products.filter(item => {
    const matchesCollection =
      selectedCollection === 'all' ||
      (item.collectionSlug || '').toLowerCase() === selectedCollection.toLowerCase();
    const matchesCategory =
      selectedCategory === 'all' ||
      (item.category || '').toLowerCase() === selectedCategory.toLowerCase();
    return matchesCollection && matchesCategory;
  });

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

  const handleToggleFavorite = (e, productId) => {
    e.stopPropagation();
    const willBeFavorite = !isFavorite(productId);
    toggleFavorite(productId);

    if (willBeFavorite) {
      setPoppingFavId(productId);
      window.setTimeout(() => {
        setPoppingFavId(prev => (prev === productId ? null : prev));
      }, 380);
    }
  };

  const openProduct = (product) => {
    navigate(`/catalog/${product._id}`, { state: { product } });
  };

  return (
    <div className="catalog-page">
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* Шапка страницы */}
        <div className="catalog-header">
          <div>
            <span className="catalog-eyebrow">Главная / Новогодние коллекции</span>
            <h1 className="catalog-title">Новогодние коллекции</h1>
            <p className="catalog-subtitle">
              Winter Solstice, Midnight Frost, Gilded Eve и Crystal Bell — праздничные выпуски ювелирного дома
            </p>
          </div>

          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => navigate('/catalog')}
              className="catalog-filter-btn"
            >
              Весь каталог
            </button>
            <button
              type="button"
              onClick={() => navigate('/configurator')}
              className="catalog-minimal-btn"
            >
              Создать свой дизайн →
            </button>
          </div>
        </div>

        {/* Выбор новогодней коллекции */}
        <div className="catalog-filters">
          {WINTER_COLLECTIONS.map(col => {
            const isActive = selectedCollection === col.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => setSelectedCollection(col.id)}
                className={`catalog-filter-btn ${isActive ? 'is-active' : ''}`}
              >
                {col.label}
              </button>
            );
          })}
        </div>

        {/* Фильтры по категориям внутри выбранной коллекции */}
        <div className="catalog-filters" style={{ marginTop: '-16px' }}>
          {CATEGORIES.map(cat => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`catalog-filter-btn ${isActive ? 'is-active' : ''}`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginTop: '60px' }}>
            Загрузка новогодних коллекций...
          </p>
        ) : filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
            <p>Для выбранной комбинации коллекции и категории пока нет украшений.</p>
          </div>
        ) : (
          <div className="catalog-grid">
            {filteredProducts.map(product => {
              const activeSize = selectedSizes[product._id] || '17';
              const primaryImage = product.images?.[0] || '';
              const secondaryImage = product.images?.[1] || '';
              const isFav = isFavorite(product._id);
              const collectionLabel = product.collectionName || 'Новогодняя коллекция';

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
                        <small>{collectionLabel}</small>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={e => handleToggleFavorite(e, product._id)}
                      className={`catalog-fav-btn ${isFav ? 'is-active' : ''} ${poppingFavId === product._id ? 'is-popping' : ''}`}
                      title={isFav ? 'Убрать из списка желаний' : 'Сохранить'}
                      aria-label={isFav ? 'Убрать из списка желаний' : 'Сохранить'}
                      aria-pressed={isFav}
                    >
                      <svg
                        width="19"
                        height="19"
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

                  <div className="catalog-card__body">
                    <div>
                      <div className="catalog-card__meta">
                        {[collectionLabel, product.metal].filter(Boolean).join(' · ')}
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
                          {['16', '17', '18', '19'].map(size => (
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
                          <span className="catalog-price-value">
                            {(Number(product.price) || 0).toLocaleString('ru-RU')} ₽
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => addItem(product, { size: activeSize })}
                          className="catalog-add-button"
                        >
                          В корзину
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
    </div>
  );
}