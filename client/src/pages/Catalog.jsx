import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { API_URL } from '../api.js';
const TIFFANY = {
  primary: '#5CA9A1',
  primaryHover: '#87d5ce',
  dark: '#4c9890',
  softBg: '#EEF7F6',
  softBorder: '#CBE4E1',
  text: '#1D3B38'
};

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const currentCategory = searchParams.get('category') || 'all';

  // Состояние для хранения выбранных размеров/характеристик по ID товара
  const [selectedSizes, setSelectedSizes] = useState({});

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/products`);
        if (response.data.success) {
          setProducts(response.data.data);
        }
      } catch (error) {
        console.error('Ошибка загрузки каталога:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = currentCategory === 'all'
    ? products
    : products.filter(p => p.category === currentCategory);

  const categories = [
    { id: 'all', label: 'Все изделия' },
    { id: 'rings', label: 'Кольца' },
    { id: 'earrings', label: 'Серьги' },
    { id: 'necklaces', label: 'Колье и подвески' },
    { id: 'bracelets', label: 'Браслеты' }
  ];

  const handleSizeSelect = (productId, size) => {
    setSelectedSizes(prev => ({ ...prev, [productId]: size }));
  };

  return (
    <div className="catalog-page">
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* Заголовок и хлебные крошки */}
        <div style={{ marginBottom: '30px' }}>
          <span style={{ fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '2px' }}>Главная / Каталог</span>
          <h2 style={{ fontSize: '32px', fontWeight: 300, textTransform: 'uppercase', letterSpacing: '2px', marginTop: '10px', marginBottom: '10px' }}>Каталог изделий</h2>
          <p style={{ color: '#888', fontSize: '14px' }}>Премиальные ювелирные украшения в наличии и под заказ</p>
        </div>

        {/* Баннер перехода в 3D-конфигуратор */}
        <div style={{ background: TIFFANY.softBg, border: `1px solid ${TIFFANY.softBorder}`, padding: '30px', textAlign: 'center', marginBottom: '40px', borderRadius: '6px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: 400, margin: '0 0 10px 0', color: TIFFANY.text }}>Не нашли идеальное украшение?</h3>
          <p style={{ color: '#5A7370', fontSize: '14px', marginBottom: '20px' }}>Соберите собственное кольцо в нашем 3D-конструкторе, выбрав металл и огранку камня.</p>
          <button
            type="button"
            onClick={() => navigate('/configurator')}
            onMouseOver={e => { e.currentTarget.style.background = TIFFANY.primaryHover; }}
            onMouseOut={e => { e.currentTarget.style.background = TIFFANY.primary; }}
            style={{
              padding: '12px 26px',
              background: TIFFANY.primary,
              color: '#FFFFFF',
              border: `1px solid ${TIFFANY.primary}`,
              borderRadius: '6px',
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '1.2px',
              fontSize: '11px',
              fontWeight: 'bold',
              transition: 'all 0.25s ease'
            }}
          >
            Перейти в 3D-редактор
          </button>
        </div>

        {/* Кнопки категорий и новая коллекция в одном ряду */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '40px', flexWrap: 'wrap' }}>
          {categories.map(cat => {
            const isActive = currentCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSearchParams(cat.id === 'all' ? {} : { category: cat.id })}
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

          <button
            type="button"
            onClick={() => navigate('/new-collection')}
            style={{
              padding: '10px 20px',
              background: '#FFFFFF',
              color: TIFFANY.dark,
              border: `1px solid ${TIFFANY.primary}`,
              borderRadius: '6px',
              fontSize: '12px',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              cursor: 'pointer',
              fontWeight: 600,
              transition: 'all 0.25s ease'
            }}
          >
            Новая коллекция
          </button>
        </div>

        {loading ? (
          <p style={{ color: '#666', textAlign: 'center', marginTop: '60px' }}>Загрузка каталога...</p>
        ) : (
          <div className="catalog-grid">
            {filteredProducts.map((product) => {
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

                  {/* Верхняя часть карточки (Кликабельная картинка) */}
                  <div
                    className="catalog-product-media"
                    onClick={() => navigate(`/catalog/${product._id}`)}
                    style={{ height: '220px', background: product.imageBg || '#1a1a1a', position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
                  >
                    {primaryImage ? (
                      <>
                        <img src={primaryImage} alt={product.title} loading="lazy" className="catalog-product-image catalog-product-image-primary" />
                        {secondaryImage && <img src={secondaryImage} alt={`${product.title} — другой ракурс`} loading="lazy" className="catalog-product-image catalog-product-image-secondary" />}
                      </>
                    ) : (
                      <div className="catalog-media-placeholder"><span>ADAMAS</span><small>Добавьте фото товара в карточке продукта</small></div>
                    )}

                    {/* Бейдж (Хит) */}
                    <span style={{ position: 'absolute', top: '15px', left: '15px', background: TIFFANY.primary, color: '#FFFFFF', fontSize: '10px', fontWeight: 'bold', padding: '4px 8px', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      Hit
                    </span>

                    {/* Кнопка Избранное (Сердечко) */}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(product._id); }}
                      style={{ position: 'absolute', top: '15px', right: '15px', background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', color: isFav ? '#ff4444' : '#fff', fontSize: '16px', backdropFilter: 'blur(4px)', transition: '0.2s' }}
                      title="В избранное"
                    >
                      {isFav ? '♥' : '♡'}
                    </button>

                  </div>

                  {/* Контентная часть карточки */}
                  <div style={{ padding: '25px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '10px', color: TIFFANY.dark, textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 600 }}>
                          {product.metal}
                        </span>
                      </div>

                      {/* Кликабельное название товара */}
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
                      {/* Выбор размера */}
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

                      {/* Цена и кнопка покупки */}
                      <div className="catalog-price-row">
                        <div>
                          <span style={{ fontSize: '9px', color: 'var(--muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '.12em' }}>Цена</span>
                          <span style={{ fontSize: '17px', fontWeight: 500, color: 'var(--ink)' }}>
                            {product.price.toLocaleString('ru-RU')} ₽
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