import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import { API_URL } from '../api.js';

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

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user, setSession } = useApp();
  const navigate = useNavigate();

  const storedProfile = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  }, []);

  const [fullName, setFullName] = useState(storedProfile?.name || user?.name || '');
  const [email, setEmail] = useState(storedProfile?.email || user?.email || '');
  const [phone, setPhone] = useState(storedProfile?.phone || user?.phone || '');
  const [city, setCity] = useState(storedProfile?.city || user?.city || 'Москва');
  const [address, setAddress] = useState(storedProfile?.address || user?.address || '');
  const [comment, setComment] = useState('');

  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderResult, setOrderResult] = useState(null);

  const formattedTotal = (Number(total) || 0).toLocaleString('ru-RU');

  useEffect(() => {
    const profile = user?.token ? user : storedProfile;
    if (!profile) return;
    setFullName(current => current || profile.name || '');
    setEmail(current => current || profile.email || '');
    setPhone(current => current || profile.phone || '');
    setCity(current => current || profile.city || 'Москва');
    setAddress(current => current || profile.address || '');
  }, [user, storedProfile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!items.length) return;

    setError('');
    setSubmitting(true);

    try {
      const rawToken = localStorage.getItem('token');
      const token = rawToken && rawToken !== 'null' && rawToken !== 'undefined' ? rawToken : null;

      const cleanEmail = email.trim().toLowerCase();
      const cleanName = fullName.trim();
      const cleanPhone = phone.trim();
      const cleanCity = city.trim();
      const cleanAddress = address.trim();

      if (!cleanName || !cleanPhone || !cleanCity || !cleanAddress) {
        setError('Заполните имя, телефон и адрес доставки.');
        setSubmitting(false);
        return;
      }

      const payload = {
        items: items.map(item => ({
          productId: item.productId,
          product: item.productId,
          _id: item.productId,
          id: item.productId,
          title: item.title,
          price: Number(item.price),
          quantity: Number(item.quantity),
          size: item.size || '',
          metal: item.metal || '',
          gem: item.gem || '',
          metalCode: item.metalCode || '',
          gemCode: item.gemCode || '',
          isCustom: Boolean(item.isCustom),
          image: item.image || '',
        })),
        total,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        guestEmail: cleanEmail,
        customerEmail: cleanEmail,
        city: cleanCity,
        address: cleanAddress,
        customer: {
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
        },
        shippingAddress: {
          city: cleanCity,
          address: cleanAddress,
          comment: comment.trim(),
        },
        paymentMethod: 'card',
      };

      const { data } = await axios.post(`${API_URL}/api/orders`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (token) {
        const profilePayload = {
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          city: cleanCity,
          address: cleanAddress,
        };
        try {
          await axios.patch(`${API_URL}/api/auth/me`, profilePayload, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setSession({
            ...user,
            token,
            ...profilePayload,
            role: user?.role,
          });
        } catch (profileError) {
          console.error('Не удалось сохранить контактные данные в профиль:', profileError);
        }
      }

      const createdOrder = data?.order || data?.data || data;
      const refCode =
        createdOrder?.orderNumber ||
        String(createdOrder?._id || Date.now()).slice(-6).toUpperCase();

      setOrderResult({
        reference: refCode,
        total,
        email: cleanEmail,
      });
      clearCart();
    } catch (err) {
      const serverMsg = err.response?.data?.message || err.response?.data?.error;
      setError(serverMsg || 'Не удалось оформить заказ. Проверьте поля и повторите попытку.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderResult) {
    return (
      <main className="checkout-page">
        <section className="checkout-success">
          <span className="checkout-kicker">Adamas · Заказ принят</span>
          <h1>Благодарим за ваш заказ</h1>
          <p style={{ color: 'var(--muted)', fontSize: '14px', lineHeight: 1.75 }}>
            Мы бережно подготовим ваше украшение в фирменной бирюзовой шкатулке с сертификатом подлинности.
          </p>
          <div className="checkout-reference">
            Номер заказа: <strong style={{ color: 'var(--ink)' }}>#{orderResult.reference}</strong> · Сумма:{' '}
            <strong style={{ color: 'var(--ink)' }}>
              {(Number(orderResult.total) || 0).toLocaleString('ru-RU')} ₽
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '18px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => navigate('/catalog')}
              className="catalog-minimal-btn"
            >
              Вернуться в каталог →
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="checkout-page">
        <section className="checkout-empty">
          <span className="checkout-kicker">Корзина пуста</span>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, margin: '10px 0 14px' }}>
            В вашей шкатулке пока нет украшений
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '13px', marginBottom: '24px' }}>
            Выберите изделие из коллекции или создайте собственное кольцо в 3D-ателье.
          </p>
          <Link to="/catalog">Перейти в каталог →</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/catalog'))}
        className="checkout-back-btn"
      >
        ← Назад
      </button>

      <header className="checkout-heading">
        <span className="checkout-kicker">Оформление заказа · Adamas</span>
        <h1>Завершение покупки</h1>
        <p>
          Бесплатная курьерская доставка со страховкой и фирменная упаковка включены в каждый заказ.
          {!user?.token && !storedProfile && (
            <>
              {' '}Уже есть аккаунт? <Link to="/login" state={{ from: '/checkout' }}>Войти</Link>
            </>
          )}
        </p>
      </header>

      <form onSubmit={handleSubmit} className="checkout-layout">
        <div className="checkout-form">
          <section className="checkout-step-card">
            <div className="checkout-section-heading">
              <span className="checkout-step">01</span>
              <div>
                <h2>Контактные данные</h2>
                <p>Для уведомлений о статусе сборки и согласования времени доставки</p>
              </div>
            </div>

            <div className="checkout-fields-grid">
              <div className="checkout-field">
                <label htmlFor="chk-name">Имя и фамилия</label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Иван Иванов"
                />
              </div>

              <div className="checkout-field-row">
                <div className="checkout-field">
                  <label htmlFor="chk-email">Электронная почта</label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="chk-phone">Телефон</label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (999) 000-00-00"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="checkout-step-card">
            <div className="checkout-section-heading">
              <span className="checkout-step">02</span>
              <div>
                <h2>Доставка и вручение</h2>
                <p>Персональная доставка курьером ювелирного дома в руки получателю</p>
              </div>
            </div>

            <div className="checkout-fields-grid">
              <div className="checkout-field">
                <label htmlFor="chk-city">Город</label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Москва"
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="chk-address">Адрес доставки</label>
                <input
                  id="chk-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Улица, дом, квартира или офис"
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="chk-comment">Пожелания к упаковке или открытке</label>
                <textarea
                  id="chk-comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Например: подписать подарочную открытку или доставить после 18:00"
                />
              </div>
            </div>
          </section>

          <section className="checkout-step-card">
            <div className="checkout-section-heading">
              <span className="checkout-step">03</span>
              <div>
                <h2>Оплата картой</h2>
                <p>Защищённая транзакция с мгновенным подтверждением</p>
              </div>
            </div>

            <div className="card-preview">
              <div className="card-preview__top">
                <span className="card-preview__brand">Adamas Privé</span>
                <span className="card-preview__chip" />
              </div>

              <div className="card-preview__number">
                {cardNumber || '•••• •••• •••• ••••'}
              </div>

              <div className="card-preview__bottom">
                <span>{cardHolder.trim() || fullName.trim() || 'CARDHOLDER NAME'}</span>
                <span>{cardExpiry || 'MM/YY'}</span>
              </div>
            </div>

            <div className="checkout-fields-grid">
              <div className="checkout-field">
                <label htmlFor="chk-card">Номер карты</label>
                <input
                  id="chk-card"
                  type="text"
                  inputMode="numeric"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  placeholder="0000 0000 0000 0000"
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="chk-holder">Имя держателя карты</label>
                <input
                  id="chk-holder"
                  type="text"
                  required
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                  placeholder="IVAN IVANOV"
                />
              </div>

              <div className="checkout-field-row">
                <div className="checkout-field">
                  <label htmlFor="chk-expiry">Срок действия</label>
                  <input
                    id="chk-expiry"
                    type="text"
                    inputMode="numeric"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    placeholder="MM/YY"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="chk-cvc">CVC / CVV</label>
                  <input
                    id="chk-cvc"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="•••"
                  />
                </div>
              </div>
            </div>
          </section>

          {error && <p className="checkout-error">{error}</p>}
        </div>

        <aside className="checkout-summary">
          <h2>Ваш заказ</h2>
          <span className="checkout-summary__subtitle">
            Изделий в заказе: {items.reduce((sum, i) => sum + i.quantity, 0)}
          </span>

          <div className="checkout-summary__items">
            {items.map(item => {
              const resolvedThumb = resolveImageUrl(item.image);
              return (
                <div key={item.key} className="checkout-summary__item">
                  <div className="checkout-summary__item-left">
                    {resolvedThumb && (
                      <div className="checkout-summary__thumb">
                        <img src={resolvedThumb} alt={item.title} />
                      </div>
                    )}
                    <div className="checkout-summary__item-info">
                      <span className="checkout-summary__item-title">{item.title}</span>
                      <span className="checkout-summary__item-meta">
                        {[
                          item.size ? `Размер ${item.size}` : null,
                          item.metal,
                          `× ${item.quantity}`,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </div>
                  </div>
                  <span className="checkout-summary__item-price">
                    {(item.price * item.quantity).toLocaleString('ru-RU')} ₽
                  </span>
                </div>
              );
            })}
          </div>

          <div className="checkout-summary__rows">
            <div className="checkout-summary__row">
              <span>Фирменная бирюзовая шкатулка и лента</span>
              <strong>Включено</strong>
            </div>
            <div className="checkout-summary__row">
              <span>Курьерская доставка со страховкой</span>
              <strong>Бесплатно</strong>
            </div>
          </div>

          <div className="checkout-summary__total">
            <span>Итого к оплате</span>
            <strong>{formattedTotal} ₽</strong>
          </div>

          <button type="submit" disabled={submitting} className="checkout-submit">
            {submitting ? (
              <>
                <span className="checkout-spinner" />
                Оформляем заказ…
              </>
            ) : (
              `Оплатить ${formattedTotal} ₽`
            )}
          </button>

          <div className="checkout-guarantee">
            <span>Сертификат подлинности на каждое украшение</span>
            <span>Бесплатный возврат или обмен размера в течение 14 дней</span>
          </div>
        </aside>
      </form>
    </main>
  );
}