import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { API_URL } from '../api.js';
import {
  FALLBACK_NEW_COLLECTION,
  DANCING_STONES_PRODUCTS
} from '../data/newCollection.js';
import { WINTER_COLLECTIONS, DANCING_COLLECTIONS } from '../data/dancingCollection.js';

const ALL_COLLECTIONS_HERO_IMAGE = '/images/catalog/new-collection.webp';

const CATEGORIES = [
  { id: 'all', label: 'Все изделия' },
  { id: 'rings', label: 'Кольца' },
  { id: 'earrings', label: 'Серьги' },
  { id: 'necklaces', label: 'Колье и подвески' },
  { id: 'bracelets', label: 'Браслеты' }
];

function resolveImageUrl(src) {
  const value = String(src || '').trim();
  if (!value) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(value)) return value;

  const normalizedPath = value.startsWith('/') ? value : `/${value}`;

  if (/^\/uploads(\/|$)/i.test(normalizedPath)) {
    const base = String(API_URL || '').replace(/\/+$/, '');
    return base ? `${base}${normalizedPath}` : normalizedPath;
  }

  return normalizedPath;
}

function isNewCollectionItem(item) {
  return Boolean(
    item?.isNew ||
    item?.isDancing ||
    item?.newCollection ||
    item?.collection === 'new' ||
    item?.collectionSlug ||
    item?.tags?.includes?.('new')
  );
}

function mergeUniqueProducts(primaryList, fallbackList) {
  const map = new Map();
  for (const item of [...primaryList, ...fallbackList]) {
    const key = (item?.title || item?._id || '').toString().trim().toLowerCase();
    if (!key) continue;
    if (!map.has(key)) {
      map.set(key, item);
    } else {
      map.set(key, { ...map.get(key), ...item });
    }
  }
  return Array.from(map.values());
}

export default function NewCollection() {
  const localAllProducts = useMemo(
    () => [...FALLBACK_NEW_COLLECTION, ...DANCING_STONES_PRODUCTS],
    []
  );

  const fallbackCollectionTabs = useMemo(() => {
    const combined = [
      { id: 'all', label: 'Все коллекции' },
      ...WINTER_COLLECTIONS.filter(c => c.id !== 'all'),
      ...DANCING_COLLECTIONS.filter(c => c.id !== 'all')
    ];
    const seen = new Set();
    return combined.filter(col => {
      if (seen.has(col.id)) return false;
      seen.add(col.id);
      return true;
    });
  }, []);
  const [databaseCollections, setDatabaseCollections] = useState([]);

  const [products, setProducts] = useState(localAllProducts);
  const [loading, setLoading] = useState(true);
  const [selectedCollection, setSelectedCollection] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSizes, setSelectedSizes] = useState({});
  const [poppingFavId, setPoppingFavId] = useState(null);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    let active = true;

    const fetchCollections = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/collections`);
        const list = Array.isArray(response.data?.data) ? response.data.data : [];
        if (active && list.length) {
          setDatabaseCollections(list);
          setSelectedCollection(current =>
            current === 'all' || list.some(collection => collection.slug === current) ? current : 'all'
          );
        }
      } catch (error) {
        console.error('Ошибка загрузки списка коллекций:', error);
      }
    };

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
          setProducts(
            fromApi.length > 0
              ? mergeUniqueProducts(fromApi, localAllProducts)
              : localAllProducts
          );
        }
      } catch (error) {
        console.error('Ошибка загрузки новой коллекции:', error);
        if (active) {
          setProducts(localAllProducts);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchCollections();
    fetchNewProducts();
    return () => { active = false; };
  }, [localAllProducts]);

  useEffect(() => {
    const collection = searchParams.get('collection');
    if (collection) setSelectedCollection(collection);
  }, [searchParams]);

  const collectionTabs = useMemo(() => {
    if (databaseCollections.length) {
      return [
        { id: 'all', label: 'Все коллекции' },
        ...databaseCollections.map(collection => ({ id: collection.slug, label: collection.title })),
      ];
    }
    return fallbackCollectionTabs;
  }, [databaseCollections, fallbackCollectionTabs]);

  const selectedCollectionData = databaseCollections.find(collection => collection.slug === selectedCollection);

  const rawHeroImage =
    selectedCollection === 'all'
      ? ALL_COLLECTIONS_HERO_IMAGE
      : selectedCollectionData?.coverImage || '';
  const heroImage = resolveImageUrl(rawHeroImage);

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
    <main className="new-collection-page">
      <div className="new-collection-shell catalog-page">

        <div className="catalog-header">
          <div>
            <span className="catalog-eyebrow">Adamas · Новинки</span>
            <h1 className="catalog-title">Коллекции сезона</h1>
            <p className="catalog-subtitle">Откройте новые украшения и выберите близкую вам историю.</p>
          </div>
          <button type="button" onClick={() => navigate('/catalog')} className="catalog-minimal-btn">Весь каталог →</button>
        </div>

        <header className="editorial-collection-hero">
          <div className="editorial-collection-hero__copy">
            <span className="editorial-eyebrow">Ювелирный дом · Новые главы</span>
            <h1>{selectedCollectionData?.title || <>Новые<br />коллекции</>}</h1>
            <p>{selectedCollectionData?.description || 'Украшения, в которых встречаются чистота линии, драгоценные материалы и свет, созданный для движения.'}</p>
            <div className="editorial-hero-actions">
              <button type="button" onClick={() => navigate('/catalog')}>Весь каталог <span>↗</span></button>
              <button type="button" onClick={() => navigate('/configurator')}>Создать свой дизайн</button>
            </div>
          </div>
          <div
            className={`editorial-collection-hero__art ${heroImage ? 'has-image' : ''}`}
            aria-hidden="true"
            style={
              heroImage
                ? {
                    backgroundImage: `url("${heroImage.replace(/["\\]/g, '')}")`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : undefined
            }
          >
            {!heroImage && (
              <>
                <span className="editorial-art-orbit editorial-art-orbit--one" />
                <span className="editorial-art-orbit editorial-art-orbit--two" />
                <span className="editorial-art-stone" />
                <span className="editorial-art-caption">
                  LUMIÈRE<br />EN MOUVEMENT
                </span>
              </>
            )}
          </div>
        </header>

        <nav className="editorial-collection-tabs" aria-label="Коллекции">
          {collectionTabs.map(col => {
            const isActive = selectedCollection === col.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => setSelectedCollection(col.id)}
                className={`editorial-collection-tab ${isActive ? 'is-active' : ''}`}
              >
                {col.label}
              </button>
            );
          })}
        </nav>

        <nav className="editorial-category-tabs" aria-label="Категории украшений">
          {CATEGORIES.map(cat => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`editorial-category-tab ${isActive ? 'is-active' : ''}`}
              >
                {cat.label}
              </button>
            );
          })}
        </nav>

        <div className="editorial-results-heading">
          <span>
            {selectedCollection === 'all'
              ? 'Избранное сезона'
              : selectedCollectionData?.title || collectionTabs.find(item => item.id === selectedCollection)?.label}
          </span>
          <small>{filteredProducts.length} изделий</small>
        </div>

        {loading && filteredProducts.length === 0 ? (
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginTop: '60px' }}>
            Загрузка коллекций...
          </p>
        ) : filteredProducts.length === 0 ? (
          <div className="editorial-empty-state">
            <p>Для выбранной комбинации коллекции и категории пока нет украшений.</p>
          </div>
        ) : (
          <div className="catalog-grid editorial-product-grid">
            {filteredProducts.map(product => {
              const activeSize = selectedSizes[product._id] || product.sizes?.[0] || '17';
              const primaryImage = resolveImageUrl(product.images?.[0] || '');
              const secondaryImage = resolveImageUrl(product.images?.[1] || '');
              const isFav = isFavorite(product._id);

              return (
                <article key={product._id} className="catalog-card">
                  <div
                    className="catalog-product-media"
                    onClick={() => openProduct(product)}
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
                        <small>{product.collectionName || 'Новая коллекция'}</small>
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
                          {(Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ['16', '17', '18', '19']).map(size => (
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
    </main>
  );
}