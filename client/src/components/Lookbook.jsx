import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { ALL_NEW_COLLECTION_PRODUCTS } from '../data/newCollection.js';
import { API_URL } from '../api.js';
import axios from 'axios';

const LOOKBOOK_PRODUCTS = [
  { ...ALL_NEW_COLLECTION_PRODUCTS.find(product => product._id === 'prod-01'), slug: 'eclat-solitaire', sku: 'ADM-LB-001' },
  { ...ALL_NEW_COLLECTION_PRODUCTS.find(product => product._id === 'prod-06'), slug: 'lumiere-hoop', sku: 'ADM-LB-002' },
  { ...ALL_NEW_COLLECTION_PRODUCTS.find(product => product._id === 'prod-11'), slug: 'aura-pendant', sku: 'ADM-LB-003' }
].filter(product => product._id);

export const NEW_COLLECTION_ITEMS = LOOKBOOK_PRODUCTS;

const EDITORIAL_CARDS = [
  {
    id: 'ring-card',
    height: '490px',
    eyebrow: 'Новая коллекция · Кольца',
    title: 'Тихое сияние',
    image: '/lookbook/lookbook-1.webp',
    alt: 'Кольцо с бриллиантом и россыпью камней на тёмном фоне',
    hotspots: [
      { id: 'spot-halo', x: '29%', y: '52%', label: 'Каст и ореол', product: NEW_COLLECTION_ITEMS[0] }
      
    ]
  },
  {
    id: 'earrings-card',
    height: '380px',
    eyebrow: 'Новая коллекция · Серьги',
    title: 'Современная классика',
    image: '/lookbook/lookbook-2.webp',
    alt: 'Золотые серьги-кольца на светлом камне в мягких тенях',
    hotspots: [
      { id: 'spot-earring', x: '50%', y: '63%', label: 'Витая серьга', product: NEW_COLLECTION_ITEMS[1] }
    ]
  },
  {
    id: 'necklace-card',
    height: '530px',
    eyebrow: 'Новая коллекция · Колье',
    title: 'Золотой час',
    image: '/lookbook/lookbook-3.webp',
    alt: 'Тонкое колье с подвеской на ключицах',
    hotspots: [
      { id: 'spot-pendant', x: '54%', y: '56%', label: 'Подвеска', product: NEW_COLLECTION_ITEMS[2] }
    ]
  }
];

export default function Lookbook() {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [activeSpotId, setActiveSpotId] = useState(null);
  const [hoveredCardId, setHoveredCardId] = useState(null);
  const [addedId, setAddedId] = useState(null);
  const [dbProducts, setDbProducts] = useState([]);

  useEffect(() => {
    const root = document.querySelector('.lookbook-reveal');
    if (!root || !('IntersectionObserver' in window)) {
      root?.classList.add('is-visible');
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        root.classList.add('is-visible');
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    axios.get(`${API_URL}/api/products`, { signal: controller.signal })
      .then(({ data }) => {
        if (data?.success && Array.isArray(data.data)) setDbProducts(data.data);
      })
      .catch(error => {
        if (!axios.isCancel(error)) console.warn('Lookbook использует локальные товары до загрузки API:', error);
      });
    return () => controller.abort();
  }, []);

  const resolveProduct = product => dbProducts.find(item =>
    (product.slug && item.slug === product.slug) ||
    (product.sku && item.sku === product.sku) ||
    item.title === product.title
  ) || product;

  const openProduct = product => {
    const resolved = resolveProduct(product);
    const productId = resolved._id || resolved.id || resolved.slug;
    if (productId) navigate(`/catalog/${encodeURIComponent(productId)}`, { state: { product: resolved } });
  };



  useEffect(() => {
    const handleClickOutside = (event) => {
      // Если клик был по самой точке или внутри её карточки — игнорируем
      if (event.target.closest('.hotspot-wrapper')) {
        return;
      }
      // Иначе клик был в пустом месте — закрываем карточку
      setActiveSpotId(null);
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);


  const handleQuickAdd = (product) => {
    addItem(product, { size: product.size });
    setAddedId(product._id);
    window.setTimeout(() => {
      setAddedId(prev => (prev === product._id ? null : prev));
    }, 1800);
  };

  return (
    <section
      aria-label="Истории Adamas"
      className="lookbook-reveal"
      style={{
        maxWidth: '1260px',
        margin: '0 auto',
        padding: '80px 24px'
      }}
    >
      <style>{`
        .editorial-lookbook-grid {
          display: grid;
          grid-template-columns: repeat(12, minmax(0, 1fr));
          gap: 28px;
          align-items: start;
        }
        .editorial-card-1 {
          grid-column: span 5;
          margin-top: 0;
        }
        .editorial-card-2 {
          grid-column: span 3;
          margin-top: 56px;
        }
        .editorial-card-3 {
          grid-column: span 4;
          margin-top: 16px;
        }

        .sharp-editorial-card {
          position: relative;
          border-radius: 0;
          overflow: visible;
          background: #F4F2EE;
          box-shadow: 0 16px 36px rgba(17, 24, 23, 0.08);
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.45s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }

        .sharp-editorial-media {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 0;
          overflow: hidden;
        }

        .tiffany-collection-btn {
          position: relative;
          overflow: hidden;
          padding: 11px 22px;
          background: #EEF7F6;
          color: #235E58;
          border: 1px solid #CBE4E1;
          border-radius: 0;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1.2px;
          cursor: pointer;
          transition:
            background-color 0.35s cubic-bezier(0.22, 1, 0.36, 1),
            color 0.35s cubic-bezier(0.22, 1, 0.36, 1),
            border-color 0.35s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.35s cubic-bezier(0.22, 1, 0.36, 1),
            transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .tiffany-collection-btn::before {
          content: '';
          position: absolute;
          top: 0;
          left: -110%;
          width: 75%;
          height: 100%;
          background: linear-gradient(
            115deg,
            transparent 0%,
            rgba(255, 255, 255, 0.65) 50%,
            transparent 100%
          );
          transform: skewX(-20deg);
          transition: left 0.65s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }

        .tiffany-collection-btn:hover {
          background: #5CA9A1;
          color: #FFFFFF;
          border-color: #5CA9A1;
          box-shadow: 0 10px 24px rgba(92, 169, 161, 0.28);
          transform: translateY(-2px);
        }

        .tiffany-collection-btn:hover::before {
          left: 140%;
        }

        .tiffany-collection-btn:active {
          transform: translateY(0);
        }

        .tiffany-collection-btn .btn-arrow {
          display: inline-block;
          margin-left: 4px;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .tiffany-collection-btn:hover .btn-arrow {
          transform: translateX(5px);
        }

        @keyframes tiffanyPulse {
          0% {
            box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.65);
          }
          70% {
            box-shadow: 0 0 0 11px rgba(255, 255, 255, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
          }
        }

        
        .hotspot-popover-card {
          opacity: 0;
          visibility: hidden;
          transform: translate(-50%, 8px);
          transition: opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
                      visibility 0.3s;
          pointer-events: none;
}

        

        .hotspot-popover-card.is-visible {
          opacity: 1;
          visibility: visible;
          transform: translate(-50%, 0);
          pointer-events: auto;
        }

        @media (max-width: 960px) {
          .editorial-lookbook-grid {
            grid-template-columns: 1fr;
          }
          .editorial-card-1,
          .editorial-card-2,
          .editorial-card-3 {
            grid-column: span 1;
            margin-top: 0;
          }
        }
      `}</style>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '40px'
        }}
      >
        <div>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '2.5px', color: '#6F8582' }}>
            Новая коллекция
          </span>
          <h2 style={{ fontSize: '32px', fontWeight: 300, letterSpacing: '2px', textTransform: 'uppercase', margin: '8px 0 0 0', color: '#141918' }}>
            Истории, которые остаются
          </h2>
        </div>

        <button
          type="button"
          className="tiffany-collection-btn"
          onClick={() => navigate('/new-collection')}
        >
          Вся новая коллекция <span className="btn-arrow">→</span>
        </button>
      </div>

      <div className="editorial-lookbook-grid">
        {EDITORIAL_CARDS.map((card, idx) => {
          const cardClass =
            idx === 0 ? 'editorial-card-1' : idx === 1 ? 'editorial-card-2' : 'editorial-card-3';
          const isHovered = hoveredCardId === card.id;

          return (
            <article
              key={card.id}
              className={`sharp-editorial-card ${cardClass}`}
              onMouseEnter={() => setHoveredCardId(card.id)}
              onMouseLeave={() => setHoveredCardId(null)}
              style={{
                height: card.height,
                transform: isHovered ? 'translateY(-5px)' : 'translateY(0)',
                boxShadow: isHovered
                  ? '0 24px 48px rgba(17, 24, 23, 0.14)'
                  : '0 16px 36px rgba(17, 24, 23, 0.08)',
                zIndex: isHovered ? 15 : 1
              }}
            >
              <div className="sharp-editorial-media">
                <img
                  src={card.image}
                  alt={card.alt}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    transform: 'none'
                  }}
                />

                {/* Скользящий световой блик при наведении */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: isHovered ? '150%' : '-120%',
                    width: '65%',
                    height: '100%',
                    background:
                      'linear-gradient(115deg, transparent 0%, rgba(255, 255, 255, 0.06) 35%, rgba(238, 247, 246, 0.28) 50%, transparent 100%)',
                    transform: 'skewX(-18deg)',
                    transition: 'left 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
                    pointerEvents: 'none',
                    zIndex: 3
                  }}
                />

                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(to top, rgba(15, 21, 20, 0.8) 0%, rgba(15, 21, 20, 0.14) 48%, rgba(15, 21, 20, 0.04) 100%)',
                    pointerEvents: 'none',
                    zIndex: 2
                  }}
                />

                <button
                  type="button"
                  onClick={() => navigate('/new-collection')}
                  style={{
                    position: 'absolute',
                    left: '22px',
                    right: '22px',
                    bottom: '20px',
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    zIndex: 4
                  }}
                >
                  <div
                    style={{
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '2px',
                      color: '#CBE4E1',
                      marginBottom: '6px'
                    }}
                  >
                    {card.eyebrow}
                  </div>
                  <h3 style={{ fontSize: '24px', fontWeight: 400, margin: 0, lineHeight: 1.2 }}>
                    {card.title}
                  </h3>
                </button>
              </div>

              {card.hotspots.map((spot) => {
                const product = resolveProduct(spot.product);
                const isOpen = activeSpotId === spot.id;
                const isAdded = addedId === product._id;

                return (
                  <div
                    key={spot.id}
                    className="hotspot-wrapper"
                    style={{
                      position: 'absolute',
                      left: spot.x,
                      top: spot.y,
                      transform: 'translate(-50%, -50%)',
                      zIndex: isOpen ? 30 : 12
                    }}
                  >
                    <button
                      type="button"
                      aria-label={`${spot.label}: ${product.title}`}
                      aria-expanded={isOpen}
                      onClick={() => setActiveSpotId(isOpen ? null : spot.id)}
                      className="hotspot-pulse-btn"
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: isOpen ? '#5CA9A1' : 'rgba(255, 255, 255, 0.34)',
                        border: '1.5px solid #FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        backdropFilter: 'blur(4px)',
                        transition: 'background-color 0.2s ease, transform 0.2s ease',
                        transform: isOpen ? 'scale(1.1)' : 'scale(1)'
                      }}
                    >
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: '#FFFFFF'
                        }}
                      />
                    </button>

                    
                      <div
                        className={`hotspot-popover-card ${isOpen ? 'is-visible' : ''}`}
                        style={{
                          position: 'absolute',
                          bottom: '42px',
                          left: '50%',
                          width: '236px',
                          background: '#FFFFFF',
                          color: '#1D3B38',
                          border: '1px solid #CBE4E1',
                          borderRadius: '0',
                          padding: '14px',
                          boxShadow: '0 16px 36px rgba(15, 24, 23, 0.18)',
                          textAlign: 'left'
                        }}
                      >
                        <div
                          style={{
                            fontSize: '10px',
                            textTransform: 'uppercase',
                            letterSpacing: '1.2px',
                            color: '#235E58',
                            fontWeight: 700,
                            marginBottom: '4px'
                          }}
                        >
                          {spot.label}
                        </div>
          <button type="button" className="lookbook-product-title" onClick={() => openProduct(product)}>
                          {product.title}
          </button>
                        <div style={{ fontSize: '11px', color: '#666', lineHeight: 1.45, marginBottom: '10px' }}>
                          {product.metal}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <strong style={{ fontSize: '14px', color: '#111' }}>
                            {Number(product.price).toLocaleString('ru-RU')} ₽
                          </strong>
                          <button
                            type="button"
                            onClick={() => openProduct(product)}
                            className="lookbook-product-cta"
                          >
                            Смотреть товар →
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            style={{
                              padding: '7px 11px',
                              background: isAdded ? '#235E58' : '#5CA9A1',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '0',
                              fontSize: '10px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              letterSpacing: '0.8px',
                              cursor: 'pointer'
                            }}
                          >
                            {isAdded ? 'Добавлено' : 'В корзину'}
                          </button>
                        </div>
                      </div>
                    
                  </div>
                );
              })}
            </article>
          );
        })}
      </div>
    </section>
  );
}
