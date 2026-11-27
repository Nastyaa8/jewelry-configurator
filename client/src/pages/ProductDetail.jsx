import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { API_URL } from '../api.js';
export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('17');
  const [activeImage, setActiveImage] = useState(0);
  const isFav = product ? isFavorite(product._id) : false;

  useEffect(() => {
    axios.get(`${API_URL}/api/products`)
      .then(response => {
        if (response.data.success) {
          setProduct(response.data.data.find(p => p._id === id));
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ padding: '140px 50px', textAlign: 'center' }}>Загрузка украшения...</div>;
  if (!product) return <div style={{ padding: '140px 50px', textAlign: 'center' }}>Товар не найден</div>;

  return (
    <div style={{ padding: '130px 28px 80px', maxWidth: '1140px', margin: '0 auto', background: '#FFFFFF', color: '#222' }}>
      <button onClick={() => navigate('/catalog')} style={{ background: 'none', border: 'none', color: '#777', cursor: 'pointer', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '30px' }}>
        ← Назад в каталог
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '50px', alignItems: 'start' }}>
        <div>
          <div style={{ height: '440px', background: '#FAF8F5', border: '1px solid #EAEAEA', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {product.images?.length ? (
              <img src={product.images[activeImage]} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ fontSize: '64px' }}>💍</span>
            )}
          </div>
          {product.images?.length > 1 && (
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
              {product.images.map((img, idx) => (
                <button key={idx} onClick={() => setActiveImage(idx)} style={{ width: '70px', height: '70px', padding: 0, border: activeImage === idx ? '2px solid #222' : '1px solid #EAEAEA', cursor: 'pointer' }}>
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <span style={{ fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '2px' }}>
            {product.metal} · {product.gem}
          </span>
          <h1 style={{ fontSize: '32px', fontWeight: 300, margin: 0 }}>{product.title}</h1>
          <span style={{ color: '#999', fontSize: '12px' }}>Артикул: {product._id.slice(-6).toUpperCase()}</span>

          <div style={{ fontSize: '28px', fontWeight: 500, color: '#111' }}>
            {product.price.toLocaleString('ru-RU')} ₽
          </div>

          <p style={{ color: '#555', fontSize: '14px', lineHeight: 1.8, borderTop: '1px solid #EAEAEA', borderBottom: '1px solid #EAEAEA', padding: '20px 0', margin: 0 }}>
            {product.description} Каждое украшение сопровождается сертификатом подлинности ювелирного дома Adamas.
          </p>

          <div>
            <label style={{ display: 'block', fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Размер:</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {['16', '17', '18', '19', '20'].map(size => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  style={{
                    width: '40px', height: '40px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer',
                    background: selectedSize === size ? '#E5DED5' : '#FAF8F5',
                    color: '#222', border: `1px solid ${selectedSize === size ? '#B8AC99' : '#E5DED5'}`,
                    fontWeight: selectedSize === size ? 'bold' : 'normal'
                  }}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
            <button
              type="button"
              onClick={() => addItem(product, { size: selectedSize })}
              style={{ flex: 1, padding: '16px', background: '#FAF8F5', color: '#222', border: '1px solid #D1C7B7', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1.5px', cursor: 'pointer' }}
            >
              Добавить в корзину
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(product._id)}
              style={{ width: '52px', background: '#FAF8F5', border: '1px solid #D1C7B7', borderRadius: '4px', cursor: 'pointer', fontSize: '20px', color: isFav ? '#D32F2F' : '#222' }}
              title="В избранное"
            >
              {isFav ? '♥' : '♡'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}