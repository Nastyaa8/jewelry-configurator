import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../api.js';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import { FALLBACK_NEW_COLLECTION } from '../data/newCollection.js';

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

export default function Profile() {
  const navigate = useNavigate();
  const { favoriteIds, toggleFavorite, setSessionToken } = useFavorites();
  const { addItem } = useCart();
  const appContext = useApp();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'wishlist' | 'account'
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });
  const [profileForm, setProfileForm] = useState(() => ({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
  }));
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  const [orders, setOrders] = useState([]);
  const [allProducts, setAllProducts] = useState(FALLBACK_NEW_COLLECTION);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [poppingId, setPoppingId] = useState(null);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const rawToken = localStorage.getItem('token');
    const token = rawToken && rawToken !== 'null' && rawToken !== 'undefined' ? rawToken : null;

    if (!token) {
      navigate('/login', { state: { from: '/profile' }, replace: true });
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };
    let isMounted = true;

    async function loadProfileData() {
      setLoading(true);
      setError('');

      try {
        const [meRes, ordersRes, productsRes] = await Promise.all([
          axios.get(`${API_URL}/api/auth/me`, { headers }),
          axios.get(`${API_URL}/api/orders/mine`, { headers }),
          axios.get(`${API_URL}/api/products`).catch(() => null),
        ]);

        if (!isMounted) return;

        const meData = meRes.data?.data || meRes.data;
        if (meData?.email) {
          const updatedUser = {
            ...(user || {}),
            name: meData.name ?? user?.name ?? '',
            email: meData.email,
            phone: meData.phone ?? user?.phone ?? '',
            address: meData.address ?? user?.address ?? '',
            city: meData.city ?? user?.city ?? '',
            role: meData.role || user?.role || 'user',
          };
          setUser(updatedUser);
          setProfileForm({
            name: updatedUser.name,
            email: updatedUser.email,
            phone: updatedUser.phone,
            address: updatedUser.address,
            city: updatedUser.city,
          });
          localStorage.setItem('user', JSON.stringify(updatedUser));
          localStorage.setItem('email', updatedUser.email);
          localStorage.setItem('role', updatedUser.role);

          const localSaved = (() => {
            try {
              const raw = JSON.parse(localStorage.getItem('adamas-favorites-v1') || '[]');
              return Array.isArray(raw) ? raw.map(String) : [];
            } catch {
              return [];
            }
          })();
          const serverWishlist = Array.isArray(meData.wishlist) ? meData.wishlist.map(String) : [];
          const mergedWishlist = Array.from(new Set([...localSaved, ...serverWishlist]));

          setSessionToken(token, mergedWishlist);

          if (typeof appContext?.setSession === 'function') {
            appContext.setSession({
              token,
              role: updatedUser.role,
              email: updatedUser.email,
              wishlist: mergedWishlist,
              name: updatedUser.name,
              phone: updatedUser.phone,
              address: updatedUser.address,
              city: updatedUser.city,
            });
          }
        }

        const fetchedOrders = Array.isArray(ordersRes.data?.data) ? ordersRes.data.data : [];
        setOrders(fetchedOrders);

        const apiProducts = Array.isArray(productsRes?.data?.data) ? productsRes.data.data : [];
        if (apiProducts.length > 0) {
          const mergedMap = new Map();
          FALLBACK_NEW_COLLECTION.forEach(item => mergedMap.set(String(item._id), item));
          apiProducts.forEach(item => mergedMap.set(String(item._id), item));
          setAllProducts(Array.from(mergedMap.values()));
        }
      } catch (err) {
        if (!isMounted) return;
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('email');
          localStorage.removeItem('role');
          setSessionToken(null, []);
          navigate('/login', { state: { from: '/profile' }, replace: true });
          return;
        }
        setError(err.response?.data?.message || 'Не удалось загрузить данные личного кабинета');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProfileData();
    return () => {
      isMounted = false;
    };
  }, [navigate, setSessionToken]);

  const wishlistProducts = useMemo(() => {
    const idSet = new Set(favoriteIds.map(String));
    return allProducts.filter(product => idSet.has(String(product._id)));
  }, [allProducts, favoriteIds]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileMessage('');

    const rawToken = localStorage.getItem('token');
    const token = rawToken && rawToken !== 'null' && rawToken !== 'undefined' ? rawToken : null;
    if (!token) {
      navigate('/login', { state: { from: '/profile' }, replace: true });
      return;
    }

    const cleanEmail = profileForm.email.trim().toLowerCase();
    if (!cleanEmail) {
      setProfileError('Укажите электронную почту.');
      return;
    }

    setSavingProfile(true);
    try {
      const { data } = await axios.patch(
        `${API_URL}/api/auth/me`,
        {
          name: profileForm.name,
          email: cleanEmail,
          phone: profileForm.phone,
          address: profileForm.address,
          city: profileForm.city,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const saved = data?.data || {};
      const nextUser = {
        ...(user || {}),
        name: saved.name ?? profileForm.name.trim(),
        email: saved.email || cleanEmail,
        phone: saved.phone ?? profileForm.phone.trim(),
        address: saved.address ?? profileForm.address.trim(),
        city: saved.city ?? profileForm.city.trim(),
        role: saved.role || user?.role || 'user',
      };

      setUser(nextUser);
      setProfileForm({
        name: nextUser.name,
        email: nextUser.email,
        phone: nextUser.phone,
        address: nextUser.address,
        city: nextUser.city,
      });
      localStorage.setItem('user', JSON.stringify(nextUser));
      localStorage.setItem('email', nextUser.email);

      if (typeof appContext?.setSession === 'function') {
        appContext.setSession({
          token,
          role: nextUser.role,
          email: nextUser.email,
          wishlist: favoriteIds,
          name: nextUser.name,
          phone: nextUser.phone,
          address: nextUser.address,
          city: nextUser.city,
        });
      }

      setProfileMessage(data?.message || 'Данные профиля сохранены');
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('email');
        localStorage.removeItem('role');
        setSessionToken(null, []);
        navigate('/login', { state: { from: '/profile' }, replace: true });
        return;
      }
      setProfileError(err.response?.data?.message || 'Не удалось сохранить данные профиля');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('email');
    localStorage.removeItem('role');
    setSessionToken(null, []);
    if (typeof appContext?.logout === 'function') {
      appContext.logout();
    }
    window.dispatchEvent(new Event('storage'));
    navigate('/', { replace: true });
  };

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

  const displayName = user?.name || user?.email?.split('@')[0] || 'Гость Adamas';

  return (
    <main className="profile-page">
      <header className="profile-hero">
        <div>
          <span className="profile-eyebrow">Личный кабинет · Adamas Privé</span>
          <h1 className="profile-title">Добро пожаловать, {displayName}</h1>
          <div className="profile-meta">
            {user?.email && <span>{user.email}</span>}
            {user?.phone && <span>{user.phone}</span>}
            {user?.role === 'admin' && <span className="profile-role-badge">Администратор дома</span>}
          </div>
        </div>

        <div className="profile-hero-actions">
          {user?.role === 'admin' && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="catalog-minimal-btn"
            >
              Панель управления →
            </button>
          )}
          <button type="button" onClick={handleLogout} className="profile-logout-btn">
            Выйти из аккаунта
          </button>
        </div>
      </header>

      <nav className="profile-tabs" aria-label="Разделы личного кабинета">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`profile-tab ${activeTab === 'orders' ? 'is-active' : ''}`}
        >
          Мои заказы ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('wishlist')}
          className={`profile-tab ${activeTab === 'wishlist' ? 'is-active' : ''}`}
        >
          Список желаний ({wishlistProducts.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('account')}
          className={`profile-tab ${activeTab === 'account' ? 'is-active' : ''}`}
        >
          Профиль и привилегии
        </button>
      </nav>

      {error && <p className="checkout-error" style={{ marginBottom: '24px' }}>{error}</p>}

      {loading ? (
        <p style={{ color: 'var(--muted)', fontSize: '13px' }}>Загружаем данные вашего профиля…</p>
      ) : (
        <>
          {activeTab === 'orders' && (
            orders.length === 0 ? (
              <section className="profile-empty-box">
                <span className="profile-eyebrow">История заказов</span>
                <h3>У вас пока нет оформленных заказов</h3>
                <p>Откройте каталог украшений или создайте кольцо по индивидуальным параметрам.</p>
                <button
                  type="button"
                  onClick={() => navigate('/catalog')}
                  className="catalog-minimal-btn"
                >
                  Перейти в каталог →
                </button>
              </section>
            ) : (
              <section className="profile-orders-list">
                {orders.map(order => {
                  const shortId = String(order._id || '').slice(-6).toUpperCase();
                  const createdDate = order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : '';
                  const isPaid = order.paymentStatus === 'paid';
                  const paymentLabel = isPaid ? 'Оплачен' : 'Ожидает оплаты';
                  const showSecondaryStatus =
                    order.status &&
                    order.status.trim().toLowerCase() !== paymentLabel.toLowerCase();
                  const orderItems = Array.isArray(order.items) ? order.items : [];
                  const totalPrice = Number(order.price || order.total || 0);

                  return (
                    <article key={order._id} className="profile-order-card">
                      <div className="profile-order-header">
                        <div>
                          <span className="profile-order-num">Заказ #{shortId}</span>
                          {createdDate && <span className="profile-order-date">от {createdDate}</span>}
                        </div>

                        <div className="profile-order-badges">
                          <span className={`profile-status-pill ${isPaid ? 'is-paid' : ''}`}>
                            {paymentLabel}
                          </span>
                          {showSecondaryStatus && (
                            <span className="profile-status-pill">{order.status}</span>
                          )}
                        </div>
                      </div>

                      <div className="profile-order-items">
                        {orderItems.length > 0 ? (
                          orderItems.map((item, idx) => {
                            const resolvedItemImage = resolveImageUrl(item.image);
                            return (
                              <div key={idx} className="profile-order-item">
                                <div className="profile-order-item-left">
                                  {resolvedItemImage && (
                                    <div className="profile-order-thumb">
                                      <img src={resolvedItemImage} alt={item.title} />
                                    </div>
                                  )}
                                  <div>
                                    <span className="profile-order-item-title">{item.title}</span>
                                    <span className="profile-order-item-meta">
                                      {[
                                        item.metal,
                                        item.gem,
                                        item.size ? `Размер ${item.size}` : null,
                                        item.quantity ? `${item.quantity} шт.` : null,
                                      ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                    </span>
                                  </div>
                                </div>

                                <span className="profile-order-item-price">
                                  {((Number(item.price) || 0) * (Number(item.quantity) || 1)).toLocaleString('ru-RU')} ₽
                                </span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="profile-order-item">
                            <span className="profile-order-item-meta">
                              {[order.metal, order.gem].filter(Boolean).join(' · ') || 'Индивидуальное украшение'}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="profile-order-footer">
                        <div>
                          <span className="profile-order-total-label">Сумма заказа</span>
                          <span className="profile-order-total-value">
                            {totalPrice.toLocaleString('ru-RU')} ₽
                          </span>
                        </div>

                        {order.paymentReference && (
                          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                            Квитанция: {order.paymentReference}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </section>
            )
          )}

          {activeTab === 'wishlist' && (
            wishlistProducts.length === 0 ? (
              <section className="profile-empty-box">
                <span className="profile-eyebrow">Список желаний</span>
                <h3>В вашем вишлисте пока пусто</h3>
                <p>Отмечайте понравившиеся изделия сердечком в каталоге, чтобы сохранить их здесь.</p>
                <button
                  type="button"
                  onClick={() => navigate('/catalog')}
                  className="catalog-minimal-btn"
                >
                  Смотреть коллекцию →
                </button>
              </section>
            ) : (
              <section className="catalog-grid">
                {wishlistProducts.map(product => {
                  const strId = String(product._id);
                  const primaryImage = resolveImageUrl(product.images?.[0] || '');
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
                          title="Убрать из списка желаний"
                          aria-label="Убрать из списка желаний"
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
                          <h3
                            className="catalog-card__title"
                            onClick={() => navigate(`/catalog/${strId}`, { state: { product } })}
                          >
                            {product.title}
                          </h3>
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
            )
          )}

          {activeTab === 'account' && (
            <section className="profile-info-grid">
              <div className="profile-info-card">
                <h2>Личные данные</h2>
                <form onSubmit={handleSaveProfile} className="auth-form">
                  <div className="auth-field">
                    <label htmlFor="profile-name" className="auth-label">Имя</label>
                    <input
                      id="profile-name"
                      type="text"
                      maxLength={80}
                      value={profileForm.name}
                      onChange={(e) => {
                        setProfileForm(prev => ({ ...prev, name: e.target.value }));
                        setProfileMessage('');
                      }}
                      placeholder="Ваше имя"
                      className="auth-input"
                    />
                  </div>

                  <div className="auth-field">
                    <label htmlFor="profile-email" className="auth-label">Электронная почта</label>
                    <input
                      id="profile-email"
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={(e) => {
                        setProfileForm(prev => ({ ...prev, email: e.target.value }));
                        setProfileMessage('');
                      }}
                      className="auth-input"
                    />
                  </div>

                  <div className="auth-field">
                    <label htmlFor="profile-phone" className="auth-label">Телефон</label>
                    <input
                      id="profile-phone"
                      type="tel"
                      maxLength={30}
                      value={profileForm.phone}
                      onChange={(e) => {
                        setProfileForm(prev => ({ ...prev, phone: e.target.value }));
                        setProfileMessage('');
                      }}
                      placeholder="+7 (999) 000-00-00"
                      className="auth-input"
                    />
                  </div>

                  <div className="auth-field">
                    <label htmlFor="profile-address" className="auth-label">Адрес доставки</label>
                    <input
                      id="profile-address"
                      type="text"
                      maxLength={240}
                      value={profileForm.address}
                      onChange={(e) => {
                        setProfileForm(prev => ({ ...prev, address: e.target.value }));
                        setProfileMessage('');
                      }}
                      placeholder="Город, улица, дом, квартира"
                      className="auth-input"
                    />
                  </div>

                  <div className="auth-field">
                    <label htmlFor="profile-city" className="auth-label">Город</label>
                    <input
                      id="profile-city"
                      type="text"
                      maxLength={100}
                      value={profileForm.city}
                      onChange={e => {
                        setProfileForm(prev => ({ ...prev, city: e.target.value }));
                        setProfileMessage('');
                      }}
                      placeholder="Москва"
                      className="auth-input"
                    />
                  </div>

                  {profileError && <div className="auth-error">{profileError}</div>}
                  {profileMessage && (
                    <p style={{ color: 'var(--accent, #1f6f68)', fontSize: '13px', margin: 0 }}>
                      {profileMessage}
                    </p>
                  )}

                  <button type="submit" disabled={savingProfile} className="auth-submit-btn">
                    {savingProfile ? 'Сохраняем…' : 'Сохранить изменения'}
                  </button>
                </form>

                <div className="profile-info-row">
                  <span className="profile-info-label">Оформленных заказов</span>
                  <span className="profile-info-value">{orders.length}</span>
                </div>
              </div>

              <div className="profile-info-card">
                <h2>Сервис ювелирного дома</h2>
                <ul className="auth-perks">
                  <li className="auth-perk">
                    <span className="auth-perk__mark">◆</span>
                    <span>Фирменная бирюзовая шкатулка с атласной лентой для каждого заказа</span>
                  </li>
                  <li className="auth-perk">
                    <span className="auth-perk__mark">◆</span>
                    <span>Бесплатная застрахованная доставка курьером в руки</span>
                  </li>
                  <li className="auth-perk">
                    <span className="auth-perk__mark">◆</span>
                    <span>Пожизненная гарантия подлинности металлов и драгоценных камней</span>
                  </li>
                  <li className="auth-perk">
                    <span className="auth-perk__mark">◆</span>
                    <span>Бесплатная чистка и полировка изделий в бутиках Adamas</span>
                  </li>
                </ul>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}