import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { API_URL } from '../api.js';
const TIFFANY = {
  primary: '#5CA9A1',
  primaryHover: '#4C968E',
  dark: '#235E58',
  softBg: '#EEF7F6',
  softBorder: '#CBE4E1',
  text: '#1D3B38'
};

const FALLBACK_NEW_COLLECTION = [
  {
    _id: 'new-eclat-ring',
    title: 'Кольцо Éclat Solitaire',
    category: 'rings',
    metal: 'Белое золото 585',
    price: 148000,
    description: 'Лаконичная шинка и бриллиант чистой огранки из новой сезонной коллекции Éclat.',
    images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=80'],
    isNew: true
  },
  {
    _id: 'new-courbet-earrings',
    title: 'Серьги Lumière Drop',
    category: 'earrings',
    metal: 'Желтое золото 585',
    price: 112000,
    description: 'Воздушные подвесные серьги с мягким зеркальным блеском для дневных и вечерних образов.',
    images: ['https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80'],
    isNew: true
  },
  {
    _id: 'new-aura-necklace',
    title: 'Колье Aura Fine',
    category: 'necklaces',
    metal: 'Розовое золото 585',
    price: 96000,
    description: 'Тонкая цепочка с изящной подвеской — акцентный минимализм новой коллекции.',
    images: ['https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=80'],
    isNew: true
  },
  {
    _id: 'new-vows-bracelet',
    title: 'Браслет Tender Line',
    category: 'bracelets',
    metal: 'Белое золото 585',
    price: 129000,
    description: 'Гибкий браслет с плавной посадкой на запястье и деликатной отделкой.',
    images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80'],
    isNew: true
  }
];

function isNewCollectionItem(item) {
  return Boolean(
    item?.isNew ||
    item?.newCollection ||
    item?.collection === 'new' ||
    item?.tags?.includes?.('new')
  );
}

export default function NewCollection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSizes, setSelectedSizes] = useState({});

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
          setProducts(fromApi.length > 0 ? fromApi : FALLBACK_NEW_COLLECTION);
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

  const categories = [
    { id: 'all', label: 'Вся коллекция' },
    { id: 'rings', label: 'Кольца' },
    { id: 'earrings', label: 'Серьги' },
    { id: 'necklaces', label: 'Колье и подвески' },
    { id: 'bracelets', label: 'Браслеты' }
  ];

  const filteredProducts = selectedCategory === 'all'
    ? products
    : products.filter(item => item.category === selectedCategory);

  const handleSizeSelect = (productId, size) => {
    setSelectedSizes(prev => ({ ...prev, [productId]: size }));
  };

  return (
    <div className="catalog-page">
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* Шапка страницы */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px', marginBottom: '30px' }}>
          <div>
            <span style={{ fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '2px' }}>
              Главная / Новая коллекция
            </span>
            <h2 style={{ fontSize: '32px', fontWeight: 300, textTransform: 'uppercase', letterSpacing: '2px', marginTop: '10px', marginBottom: '10px' }}>
              Новая коллекция
            </h2>
            <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>
              Сезонные новинки из благородных металлов и драгоценных камней
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => navigate('/catalog')}
              style={{
                padding: '11px 20px',
                background: TIFFANY.softBg,
                color: TIFFANY.dark,
                border: `1px solid ${TIFFANY.softBorder}`,
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '1px',
                cursor: 'pointer',
                transition: 'all 0.25s ease'
              }}
            >
              Весь каталог
            </button>
            <button
              type="button"
              onClick={() => navigate('/configurator')}
              onMouseOver={e => { e.currentTarget.style.background = TIFFANY.primaryHover; }}
              onMouseOut={e => { e.currentTarget.style.background = TIFFANY.primary; }}
              style={{
                padding: '11px 20px',
                background: TIFFANY.primary,
                color: '#FFFFFF',
                border: `1px solid ${TIFFANY.primary}`,
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                cursor: 'pointer',
                transition: 'all 0.25s ease'
              }}
            >
              Создать свой дизайн
            </button>
          </div>
        </div>

        {/* Фильтры по категориям внутри новой коллекции */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '40px', flexWrap: 'wrap' }}>
          {categories.map(cat => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  padding: '10px 20px',
                  background: isActive ? TIFFANY.primary : TIFFANY.softBg,
                  color: isActive ? '#FFFFFF' : TIFFANY.dark,
                  border: `1px solid ${isActive ? TIFFANY.primary : TIFFANY.softBorder}`,
                  borderRadius: '6px',
                  fontSize: '12px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  cursor: 'pointer',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'all 0.25s ease'
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <p style={{ color: '#666', textAlign: 'center', marginTop: '60px' }}>Загрузка новой коллекции...</p>
        ) : filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#777' }}>
            <p>В этой категории новой коллекции пока нет украшений.</p>
          </div>
        ) : (
          <div className="catalog-grid">
            {filteredProducts.map(product => {
              const activeSize = selectedSizes[product._id] || '17';
              const primaryImage = product.images?.[0] || '';
              const secondaryImage = product.images?.[1] || '';
              const isFav = isFavorite(product._id);

              return (
                <div
                  key={product._id}
                  className="catalog-card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'transform 0.3s ease'
                  }}
                  onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-4px)'; }}
                  onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  <div
                    className="catalog-product-media"
                    onClick={() => navigate(`/catalog/${product._id}`)}
                    style={{ height: '220px', background: product.imageBg || '#1a1a1a', position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
                  >
                    {primaryImage ? (
                      <>
                        <img src={primaryImage} alt={product.title} loading="lazy" className="catalog-product-image catalog-product-image-primary" />
                        {secondaryImage && (
                          <img src={secondaryImage} alt={`${product.title} — другой ракурс`} loading="lazy" className="catalog-product-image catalog-product-image-secondary" />
                        )}
                      </>
                    ) : (
                      <div className="catalog-media-placeholder">
                        <span>ADAMAS</span>
                        <small>Новинка коллекции</small>
                      </div>
                    )}

                    <span style={{ position: 'absolute', top: '15px', left: '15px', background: TIFFANY.primary, color: '#FFFFFF', fontSize: '10px', fontWeight: 'bold', padding: '4px 8px', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      New
                    </span>

                    <button
                      type="button"
                      onClick={e => { e.stopPropagation(); toggleFavorite(product._id); }}
                      style={{ position: 'absolute', top: '15px', right: '15px', background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', color: isFav ? '#ff4444' : '#fff', fontSize: '16px', backdropFilter: 'blur(4px)', transition: '0.2s' }}
                      title="В избранное"
                    >
                      {isFav ? '♥' : '♡'}
                    </button>
                  </div>

                  <div style={{ padding: '25px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '10px', color: TIFFANY.dark, textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 600 }}>
                          {product.metal}
                        </span>
                      </div>

                      <h3
                        onClick={() => navigate(`/catalog/${product._id}`)}
                        style={{ fontSize: '18px', fontWeight: 400, marginBottom: '10px', color: 'var(--ink)', cursor: 'pointer', transition: 'color 0.2s' }}
                        onMouseOver={e => { e.target.style.color = TIFFANY.dark; }}
                        onMouseOut={e => { e.target.style.color = 'var(--ink)'; }}
                      >
                        {product.title}
                      </h3>

                      <p style={{ color: 'var(--muted)', fontSize: '12px', lineHeight: '1.7', marginBottom: '20px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {product.description}
                      </p>
                    </div>

                    <div>
                      <div className="catalog-size-picker">
                        <div style={{ fontSize: '10px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Размер:</div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {['16', '17', '18', '19'].map(size => (
                            <button
                              key={size}
                              type="button"
                              onClick={() => handleSizeSelect(product._id, size)}
                              style={{
                                width: '30px',
                                height: '30px',
                                background: activeSize === size ? TIFFANY.primary : 'transparent',
                                color: activeSize === size ? '#FFFFFF' : 'var(--muted)',
                                border: `1px solid ${activeSize === size ? TIFFANY.primary : 'var(--line)'}`,
                                borderRadius: '50%',
                                fontSize: '11px',
                                cursor: 'pointer',
                                transition: '0.2s'
                              }}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="catalog-price-row">
                        <div>
                          <span style={{ fontSize: '9px', color: 'var(--muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '.12em' }}>Цена</span>
                          <span style={{ fontSize: '17px', fontWeight: 500, color: 'var(--ink)' }}>
                            {Number(product.price || 0).toLocaleString('ru-RU')} ₽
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
                </div>
              );
            })}
         </div>
        )}

        <style>{`
          .catalog-card .catalog-product-image {
            transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
            will-change: transform;
          }
          .catalog-card:hover .catalog-product-image-primary {
            transform: scale(1.1);
          }
        `}</style>
      </div>
    </div>
  );
}