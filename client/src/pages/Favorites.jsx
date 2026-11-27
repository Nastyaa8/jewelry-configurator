import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { API_URL } from '../api.js';

const PRODUCTS_URL = `${API_URL}/api/products`;

export default function Favorites() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSizes, setSelectedSizes] = useState({});
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { addItem } = useCart();
  const navigate = useNavigate();
  useEffect(() => {
    axios.get(API_URL)
      .then(({ data }) => { if (data.success) setProducts(data.data); })
      .finally(() => setLoading(false));
  }, []);

  const favorites = products.filter(product => favoriteIds.includes(String(product._id)));

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '130px 28px 80px', minHeight: '80vh', background: '#FFFFFF', color: '#222' }}>
      <div style={{ marginBottom: '36px' }}>
        <span style={{ fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '2px' }}>Ваша коллекция</span>
        <h1 style={{ fontSize: '32px', fontWeight: 300, textTransform: 'uppercase', letterSpacing: '2px', marginTop: '8px' }}>Избранное</h1>
      </div>

      {loading ? (
        <p style={{ color: '#888' }}>Загрузка избранного…</p>
      ) : favorites.length === 0 ? (
        <section style={{ padding: '60px 24px', border: '1px solid #EAEAEA', textAlign: 'center', background: '#FAFAFA' }}>
          <p style={{ fontSize: '16px', color: '#555', marginBottom: '20px' }}>В избранном пока нет украшений.</p>
          <button onClick={() => navigate('/catalog')} style={{ padding: '14px 28px', background: '#FAF8F5', color: '#222', border: '1px solid #D1C7B7', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1.5px', cursor: 'pointer' }}>
            Перейти в каталог
          </button>
        </section>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '28px' }}>
          {favorites.map(product => {
            const activeSize = selectedSizes[product._id] || '17';
            return (
              <div key={product._id} style={{ border: '1px solid #EAEAEA', background: '#FFFFFF', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div onClick={() => navigate(`/catalog/${product._id}`)} style={{ height: '240px', background: '#FAF8F5', position: 'relative', cursor: 'pointer', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '36px' }}>💍</span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(product._id); }}
                    style={{ position: 'absolute', top: '14px', right: '14px', width: '34px', height: '34px', borderRadius: '50%', background: '#FAF8F5', border: '1px solid #D1C7B7', color: '#D32F2F', cursor: 'pointer', fontSize: '16px' }}
                    title="Убрать из избранного"
                  >
                    ♥
                  </button>
                </div>

                <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '10px', color: '#888', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '6px' }}>{product.metal}</div>
                    <h3 onClick={() => navigate(`/catalog/${product._id}`)} style={{ fontSize: '18px', fontWeight: 400, margin: '0 0 10px 0', cursor: 'pointer', color: '#111' }}>{product.title}</h3>
                    <p style={{ fontSize: '12px', color: '#666', lineHeight: 1.6, marginBottom: '18px' }}>{product.description}</p>
                  </div>

                  <div>
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ fontSize: '10px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Размер:</div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {['16', '17', '18', '19'].map(size => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setSelectedSizes(prev => ({ ...prev, [product._id]: size }))}
                            style={{
                              width: '32px', height: '32px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer',
                              background: activeSize === size ? '#E5DED5' : '#FAF8F5',
                              color: '#222', border: `1px solid ${activeSize === size ? '#B8AC99' : '#E5DED5'}`
                            }}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #F0F0F0', paddingTop: '16px' }}>
                      <strong style={{ fontSize: '17px' }}>{Number(product.price).toLocaleString('ru-RU')} ₽</strong>
                      <button
                        type="button"
                        onClick={() => addItem(product, { size: activeSize })}
                        style={{ padding: '10px 18px', background: '#FAF8F5', color: '#222', border: '1px solid #D1C7B7', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', cursor: 'pointer' }}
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
    </main>
  );
}