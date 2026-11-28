import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { API_URL } from '../api.js';
import { FALLBACK_NEW_COLLECTION } from '../data/newCollection.js';

const DEFAULT_SIZES = ['16', '17', '18', '19'];
const ZOOM_SCALE = 1.3;

const CATEGORIES = [
  { id: 'all', label: 'Все изделия' },
  { id: 'rings', label: 'Кольца' },
  { id: 'earrings', label: 'Серьги' },
  { id: 'necklaces', label: 'Колье и подвески' },
  { id: 'bracelets', label: 'Браслеты' }
];

const SORT_OPTIONS = [
  { id: 'default', label: 'По умолчанию' },
  { id: 'price-asc', label: 'Цена: по возрастанию' },
  { id: 'price-desc', label: 'Цена: по убыванию' },
  { id: 'title-asc', label: 'По названию (А–Я)' }
];

const DEFAULT_METALS = [
  'Белое золото 585',
  'Белое золото 750',
  'Желтое золото 585',
  'Желтое золото 750',
  'Розовое золото 585',
  'Розовое золото 750',
  'Платина 950',
  'Серебро 925',
  'Родированное серебро 925'
];

const DEFAULT_GEMS = [
  'Бриллиант',
  'Сапфир',
  'Изумруд',
  'Рубин',
  'Топаз London',
  'Топаз Sky',
  'Аквамарин',
  'Морганит',
  'Аметист',
  'Цитрин',
  'Хризолит',
  'Гранат',
  'Турмалин',
  'Жемчуг',
  'Перламутр',
  'Горный хрусталь',
  'Оникс'
];

function mergeProductsWithFallback(apiProducts) {
  const map = new Map();
  apiProducts.forEach(item => {
    if (item?._id) map.set(String(item._id), item);
  });
  FALLBACK_NEW_COLLECTION.forEach(item => {
    if (item?._id && !map.has(String(item._id))) {
      map.set(String(item._id), item);
    }
  });
  return Array.from(map.values());
}

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedId, setAddedId] = useState(null);
  const [poppingFavId, setPoppingFavId] = useState(null);

  // Состояния сортировки и боковой фильтрации
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState('default');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedMetal, setSelectedMetal] = useState('all');
  const [selectedGem, setSelectedGem] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const sortRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const currentCategory = searchParams.get('category') || 'all';
  const [selectedSizes, setSelectedSizes] = useState({});

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await axios.get(`${API_URL}/api/products`, {
          signal: controller.signal
        });
        if (response.data?.success && Array.isArray(response.data.data)) {
          setProducts(mergeProductsWithFallback(response.data.data));
        } else {
          setProducts(FALLBACK_NEW_COLLECTION);
        }
      } catch (err) {
        if (!axios.isCancel(err)) {
          console.error('Ошибка загрузки каталога:', err);
          setProducts(FALLBACK_NEW_COLLECTION);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, []);

  // Закрытие выпадающего списка сортировки по клику вне него и Esc для панели фильтров
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSortOpen(false);
        setFilterOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const availableMetals = useMemo(() => {
    const fromProducts = products.map(p => p.metal).filter(Boolean);
    return ['all', ...Array.from(new Set([...DEFAULT_METALS, ...fromProducts]))];
  }, [products]);

  const availableGems = useMemo(() => {
    const fromProducts = products.map(p => p.gem || p.stone).filter(Boolean);
    return ['all', ...Array.from(new Set([...DEFAULT_GEMS, ...fromProducts]))];
  }, [products]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedMetal !== 'all') count += 1;
    if (selectedGem !== 'all') count += 1;
    if (minPrice !== '') count += 1;
    if (maxPrice !== '') count += 1;
    return count;
  }, [selectedMetal, selectedGem, minPrice, maxPrice]);

  const visibleProducts = useMemo(() => {
    const min = minPrice !== '' ? Number(minPrice) : null;
    const max = maxPrice !== '' ? Number(maxPrice) : null;

    const filtered = products.filter(p => {
      const matchesCategory =
        currentCategory === 'all' ||
        (p.category || '').toLowerCase() === currentCategory.toLowerCase();
      const matchesMetal =
        selectedMetal === 'all' ||
        String(p.metal || '').toLowerCase() === selectedMetal.toLowerCase();
      const productGem = p.gem || p.stone || '';
      const matchesGem =
        selectedGem === 'all' ||
        String(productGem).toLowerCase() === selectedGem.toLowerCase();
      const price = Number(p.price) || 0;
      const matchesMin = min === null || Number.isNaN(min) || price >= min;
      const matchesMax = max === null || Number.isNaN(max) || price <= max;

      return matchesCategory && matchesMetal && matchesGem && matchesMin && matchesMax;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    } else if (sortBy === 'title-asc') {
      sorted.sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'ru'));
    }

    return sorted;
  }, [products, currentCategory, selectedMetal, selectedGem, minPrice, maxPrice, sortBy]);

  const resetAllFilters = () => {
    setSelectedMetal('all');
    setSelectedGem('all');
    setMinPrice('');
    setMaxPrice('');
  };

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

  const currentSortLabel = SORT_OPTIONS.find(opt => opt.id === sortBy)?.label || 'Сортировка';

  return (
    <div className="catalog-page">
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div className="catalog-header">
          <div>
            <span className="catalog-eyebrow">Главная / Каталог</span>
            <h1 className="catalog-title">Каталог изделий</h1>
            <p className="catalog-subtitle">
              Высокое ювелирное искусство, фирменная огранка и изделия в наличии
            </p>
          </div>
        </div>

        <div className="catalog-banner">
          <div className="catalog-banner__copy">
            <h3>Индивидуальный дизайн в 3D</h3>
            <p>Подберите металл, посадку и огранку камня в интерактивном редакторе.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/configurator')}
            className="catalog-minimal-btn"
          >
            Открыть 3D-редактор →
          </button>
        </div>

        {/* Категории + выпадающая сортировка + кнопка выезжающих фильтров */}
        <div className="catalog-toolbar">
          <div className="catalog-filters" style={{ marginBottom: 0, flex: 1 }}>
            {CATEGORIES.map(cat => {
              const isActive = currentCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSearchParams(cat.id === 'all' ? {} : { category: cat.id })}
                  className={`catalog-filter-btn ${isActive ? 'is-active' : ''}`}
                >
                  {cat.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => navigate('/new-collection')}
              className="catalog-collection-link"
            >
              Новая коллекция
            </button>
          </div>

          <div className="catalog-toolbar__actions">
            {/* Выпадающий список сортировки под кнопкой */}
            <div className="catalog-sort" ref={sortRef}>
              <button
                type="button"
                onClick={() => setSortOpen(prev => !prev)}
                className={`catalog-filter-btn ${sortBy !== 'default' ? 'is-active' : ''}`}
                aria-expanded={sortOpen}
              >
                {sortBy === 'default' ? 'Сортировка ▾' : `${currentSortLabel} ▾`}
              </button>

              <div className={`catalog-sort-dropdown ${sortOpen ? 'is-open' : ''}`}>
                {SORT_OPTIONS.map(option => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setSortBy(option.id);
                      setSortOpen(false);
                    }}
                    className={`catalog-sort-option ${sortBy === option.id ? 'is-selected' : ''}`}
                  >
                    <span>{option.label}</span>
                    {sortBy === option.id && <span>✓</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Кнопка открытия боковой панели фильтрации */}
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className={`catalog-minimal-btn ${activeFiltersCount > 0 ? 'is-active' : ''}`}
            >
              Фильтры{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}
            </button>
          </div>
        </div>

        {loading ? (
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginTop: '60px' }}>
            Загрузка каталога...
          </p>
        ) : error ? (
          <p style={{ color: '#a13c36', textAlign: 'center', marginTop: '60px' }}>
            {error}
          </p>
        ) : visibleProducts.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: '60px' }}>
            <p style={{ color: 'var(--muted)', marginBottom: '16px' }}>
              По выбранным параметрам украшений не найдено.
            </p>
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="catalog-minimal-btn"
              >
                Сбросить фильтры
              </button>
            )}
          </div>
        ) : (
          <div className="catalog-grid">
            {visibleProducts.map((product) => {
              const sizes = Array.isArray(product.sizes) && product.sizes.length > 0
                ? product.sizes.map(String)
                : DEFAULT_SIZES;
              const activeSize = selectedSizes[product._id] || sizes[0];
              const primaryImage = product.images?.[0] || '';
              const secondaryImage = product.images?.[1] || '';
              const isFav = isFavorite(product._id);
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
                      onClick={(e) => handleToggleFavorite(e, product._id)}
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

      {/* Выезжающая сбоку панель фильтрации */}
      <div
        className={`filter-drawer-backdrop ${filterOpen ? 'is-open' : ''}`}
        onClick={() => setFilterOpen(false)}
      />

      <aside className={`filter-drawer ${filterOpen ? 'is-open' : ''}`} aria-label="Фильтры каталога">
        <div className="filter-drawer__header">
          <h2 className="filter-drawer__title">Фильтры</h2>
          <button
            type="button"
            onClick={() => setFilterOpen(false)}
            className="filter-drawer__close"
            aria-label="Закрыть фильтры"
          >
            ×
          </button>
        </div>

        <div className="filter-drawer__body">
          {availableMetals.length > 1 && (
            <div>
              <span className="filter-group__label">Металл</span>
              <div className="filter-chips">
                {availableMetals.map(metal => (
                  <button
                    key={metal}
                    type="button"
                    onClick={() => setSelectedMetal(metal)}
                    className={`filter-chip ${selectedMetal === metal ? 'is-active' : ''}`}
                  >
                    {metal === 'all' ? 'Все металлы' : metal}
                  </button>
                ))}
              </div>
            </div>
          )}

          {availableGems.length > 1 && (
            <div>
              <span className="filter-group__label">Вставка / камень</span>
              <div className="filter-chips">
                {availableGems.map(gem => (
                  <button
                    key={gem}
                    type="button"
                    onClick={() => setSelectedGem(gem)}
                    className={`filter-chip ${selectedGem === gem ? 'is-active' : ''}`}
                  >
                    {gem === 'all' ? 'Все камни' : gem}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <span className="filter-group__label">Цена, ₽</span>
            <div className="filter-price-inputs">
              <input
                type="number"
                min="0"
                placeholder="От"
                value={minPrice}
                onChange={e => setMinPrice(e.target.value)}
                className="filter-price-input"
              />
              <input
                type="number"
                min="0"
                placeholder="До"
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                className="filter-price-input"
              />
            </div>
          </div>
        </div>

        <div className="filter-drawer__footer">
          <button
            type="button"
            onClick={resetAllFilters}
            className="catalog-filter-btn"
          >
            Сбросить
          </button>
          <button
            type="button"
            onClick={() => setFilterOpen(false)}
            className="catalog-minimal-btn"
          >
            Показать ({visibleProducts.length})
          </button>
        </div>
      </aside>
    </div>
  );
}