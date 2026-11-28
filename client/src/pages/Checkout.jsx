import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { API_URL } from '../api.js';

const API = `${API_URL}/api`;
const formatPrice = value => `${Number(value).toLocaleString('ru-RU')} ₽`;

const inputStyle = {
  width: '100%',
  padding: '14px',
  border: '1px solid #EAEAEA',
  borderRadius: 0,
  background: '#FAFAFA',
  color: '#333',
  fontSize: '14px',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle = {
  display: 'block',
  color: '#777',
  fontSize: '11px',
  textTransform: 'uppercase',
  letterSpacing: '1px',
  marginBottom: '8px',
};

function validateCard(values) {
  const number = values.cardNumber.replace(/\D/g, '');
  if (number.length !== 16) return 'Номер карты должен содержать 16 цифр.';
  let sum = 0;
  let doubleDigit = false;
  for (let index = number.length - 1; index >= 0; index -= 1) {
    let digit = Number(number[index]);
    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleDigit = !doubleDigit;
  }
  if (sum % 10 !== 0) return 'Проверьте номер карты.';
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.expiry)) return 'Срок действия укажите в формате MM/YY.';
  const [month, year] = values.expiry.split('/').map(Number);
  if (new Date(2000 + year, month, 1) <= new Date(new Date().getFullYear(), new Date().getMonth(), 1)) {
    return 'Срок действия карты истёк.';
  }
  if (!/^\d{3,4}$/.test(values.cvv)) return 'CVV должен содержать 3 или 4 цифры.';
  return '';
}

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useApp();
  const { items, total, clearCart } = useCart();

  const [email, setEmail] = useState(user?.email || '');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paid, setPaid] = useState(null);
  const [pendingOrderId, setPendingOrderId] = useState(null);
  const [pendingEmail, setPendingEmail] = useState('');
  const [resumeEmail, setResumeEmail] = useState('');
  const [lookupOrderId, setLookupOrderId] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);

  const cardDigits = cardNumber.replace(/\D/g, '').slice(0, 16);
  const formattedCard = cardDigits.replace(/(.{4})/g, '$1 ').trim();

  const orderItems = useMemo(() => items.map(item => ({
    productId: item.productId,
    title: item.title,
    metal: item.metal,
    gem: item.gem,
    size: item.size,
    price: item.price,
    quantity: item.quantity,
  })), [items]);

  useEffect(() => {
    if (!user?.email) return;
    setEmail(user.email);
  }, [user?.email]);

  const submit = async event => {
    event.preventDefault();
    setError('');
    if (!items.length && !pendingOrderId) {
      setError('Корзина пуста. Вернитесь в каталог и выберите украшения.');
      return;
    }
    if (!user?.token && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Укажите корректный email для подтверждения заказа.');
      return;
    }
    const cardError = validateCard({ cardNumber: cardDigits, expiry, cvv });
    if (cardError) {
      setError(cardError);
      return;
    }

    setSubmitting(true);
    try {
      const headers = user?.token ? { Authorization: `Bearer ${user.token}` } : {};
      let orderId = pendingOrderId;
      if (!orderId || (!user?.token && pendingOrderId && pendingEmail !== email.trim().toLowerCase())) {
        const created = await axios.post(`${API}/orders`, {
          items: orderItems,
          guestEmail: user?.token ? undefined : email.trim(),
        }, { headers });
        orderId = created.data.orderId;
        setPendingOrderId(orderId);
        setPendingEmail(user?.token ? '' : email.trim().toLowerCase());
      }
      const payment = await axios.post(`${API}/orders/${orderId}/pay`, {
        cardNumber: cardDigits,
        expiry,
        cvv,
        email: user?.token ? undefined : email.trim().toLowerCase(),
      }, { headers });
      clearCart();
      setPaid(payment.data.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось завершить заказ. Попробуйте ещё раз.');
    } finally {
      setSubmitting(false);
    }
  };

  const lookupOrder = async (event, orderIdOverride = '') => {
    event.preventDefault();
    setLookupError('');
    const orderId = orderIdOverride || lookupOrderId.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resumeEmail.trim()) || !/^[a-f\d]{24}$/i.test(orderId)) {
      setLookupError('Введите корректный email и номер заказа.');
      return;
    }
    setLookupLoading(true);
    try {
      const { data } = await axios.get(`${API}/orders/${orderId}`, {
        params: { email: resumeEmail.trim().toLowerCase() },
      });
      setPaid(data.data);
    } catch (requestError) {
      setLookupError(requestError.response?.data?.message || 'Не удалось найти заказ.');
    } finally {
      setLookupLoading(false);
    }
  };

  if (paid) {
    return (
      <main className="checkout-status-page">
        <span style={{ fontSize: '11px', color: '#999', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px' }}>
          Adamas · информация о заказе
        </span>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 300, letterSpacing: '3px', margin: '0 0 20px 0', textAlign: 'center' }}>
          {paid.paymentStatus === 'paid' ? 'Спасибо за ваш выбор' : 'Ваш заказ'}
        </h1>
        <p style={{ color: '#666', marginBottom: '10px', textAlign: 'center' }}>
          {paid.paymentStatus === 'paid' ? 'Оплата прошла успешно.' : 'Заказ найден. Текущий статус:'}{' '}
          <strong style={{ color: '#333' }}>{paid.status}</strong>.
        </p>
        <p style={{ color: '#999', marginBottom: '36px', textAlign: 'center', wordBreak: 'break-all' }}>
          Номер заказа: <span style={{ color: '#333', fontWeight: 'bold' }}>{String(paid._id)}</span>
        </p>

        {!user?.token && (
          <form onSubmit={event => lookupOrder(event, String(paid._id))} className="checkout-status-lookup">
            <input
              type="email"
              value={resumeEmail}
              onChange={event => setResumeEmail(event.target.value)}
              placeholder="Email заказа"
              style={{ ...inputStyle, flex: '1 1 200px', padding: '10px 12px' }}
            />
            <button
              type="submit"
              disabled={lookupLoading}
              style={{ padding: '10px 20px', background: '#FAF8F5', border: '1px solid #D1C7B7', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              {lookupLoading ? '...' : 'Обновить статус'}
            </button>
          </form>
        )}
        {lookupError && <p style={{ color: '#D32F2F', fontSize: '12px', marginBottom: '16px' }}>{lookupError}</p>}

        <button
          type="button"
          onClick={() => navigate(user?.token ? '/profile' : '/catalog')}
          style={{ padding: '14px 30px', background: '#333', color: '#fff', border: 'none', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          {user?.token ? 'Мои заказы' : 'Продолжить покупки'}
        </button>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <style>{`
        .checkout-page {
          padding: 120px 50px 80px;
          background: #FFFFFF;
          min-height: 100vh;
          color: #333;
          box-sizing: border-box;
        }
        .checkout-status-page {
          padding: 120px 20px 60px;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #FAFAFA;
          color: #333;
          box-sizing: border-box;
        }
        .checkout-lookup-box {
          background: #FAFAFA;
          padding: 30px;
          border: 1px solid #EAEAEA;
          margin-bottom: 40px;
        }
        .checkout-lookup-fields {
          display: flex;
          gap: 20px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }
        .checkout-lookup-fields > * {
          flex: 1 1 220px;
        }
        .checkout-grid {
          display: flex;
          gap: 50px;
          flex-wrap: wrap;
          align-items: flex-start;
        }
        .checkout-form-col {
          flex: 1 1 460px;
          min-width: 0;
        }
        .checkout-summary-col {
          flex: 1 1 340px;
          min-width: 0;
        }
        .checkout-card-row {
          display: flex;
          gap: 20px;
          margin-bottom: 30px;
          flex-wrap: wrap;
        }
        .checkout-card-row > div {
          flex: 1 1 140px;
        }
        .checkout-status-lookup {
          display: flex;
          gap: 10px;
          margin-bottom: 30px;
          flex-wrap: wrap;
          justify-content: center;
          max-width: 420px;
          width: 100%;
        }
        @media (max-width: 768px) {
          .checkout-page {
            padding: 92px 20px 60px;
          }
          .checkout-lookup-box {
            padding: 20px;
            margin-bottom: 28px;
          }
          .checkout-grid {
            gap: 32px;
          }
          .checkout-card-row {
            gap: 16px;
            margin-bottom: 24px;
          }
        }
      `}</style>

      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <div style={{ marginBottom: '36px' }}>
          <span style={{ fontSize: '11px', color: '#999', textTransform: 'uppercase', letterSpacing: '2px' }}>
            Завершение покупки
          </span>
          <h1 style={{ fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: 300, textTransform: 'uppercase', letterSpacing: '2px', margin: '10px 0' }}>
            Оформление заказа
          </h1>
          <p style={{ color: '#777', fontSize: '14px', margin: 0 }}>
            {user?.token ? (
              <>Вы вошли как <strong>{user.email}</strong>.</>
            ) : (
              <>Оформляете как гость? <Link to="/login" style={{ color: '#333', fontWeight: 'bold' }}>Войдите</Link>, чтобы сохранить заказ.</>
            )}
          </p>
        </div>

        {!user?.token && (
          <form onSubmit={lookupOrder} className="checkout-lookup-box">
            <strong style={{ display: 'block', marginBottom: '10px' }}>Уже создавали заказ?</strong>
            <p style={{ color: '#777', fontSize: '13px', marginBottom: '20px' }}>
              Проверьте его статус по номеру заказа и email.
            </p>
            <div className="checkout-lookup-fields">
              <input
                value={lookupOrderId}
                onChange={event => setLookupOrderId(event.target.value)}
                placeholder="24-значный ID"
                style={inputStyle}
              />
              <input
                type="email"
                value={resumeEmail}
                onChange={event => setResumeEmail(event.target.value)}
                placeholder="mail@example.com"
                style={inputStyle}
              />
            </div>
            {lookupError && <p style={{ color: '#D32F2F', fontSize: '13px', marginBottom: '15px' }}>{lookupError}</p>}
            <button
              type="submit"
              disabled={lookupLoading}
              style={{ padding: '12px 24px', background: '#FAF8F5', border: '1px solid #D1C7B7', cursor: 'pointer', textTransform: 'uppercase', fontSize: '11px', fontWeight: 'bold' }}
            >
              {lookupLoading ? 'Проверяем…' : 'Найти заказ'}
            </button>
          </form>
        )}

        {!items.length ? (
          <section style={{ textAlign: 'center', padding: '50px 24px', background: '#FAFAFA', border: '1px solid #EAEAEA' }}>
            <p style={{ color: '#777', marginBottom: '20px' }}>Корзина пока пуста.</p>
            <Link
              to="/catalog"
              style={{ display: 'inline-block', padding: '12px 24px', background: '#333', color: '#fff', textDecoration: 'none', textTransform: 'uppercase', fontSize: '11px', fontWeight: 'bold', letterSpacing: '1px' }}
            >
              Вернуться в каталог
            </Link>
          </section>
        ) : (
          <div className="checkout-grid">
            <div className="checkout-form-col">
              <form onSubmit={submit} noValidate>
                {!user?.token && (
                  <div style={{ marginBottom: '32px' }}>
                    <label style={labelStyle}>Email для подтверждения заказа</label>
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={event => setEmail(event.target.value)}
                      placeholder="mail@example.com"
                      style={inputStyle}
                    />
                  </div>
                )}

                <h2 style={{ fontSize: '18px', fontWeight: 300, borderBottom: '1px solid #EAEAEA', paddingBottom: '15px', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Оплата картой
                </h2>
                <p style={{ color: '#999', fontSize: '12px', marginBottom: '24px' }}>
                  Безопасная демонстрационная форма
                </p>

                <div style={{ marginBottom: '20px' }}>
                  <label style={labelStyle}>Номер карты</label>
                  <input
                    inputMode="numeric"
                    autoComplete="cc-number"
                    value={formattedCard}
                    onChange={event => setCardNumber(event.target.value.replace(/\D/g, '').slice(0, 16))}
                    placeholder="0000 0000 0000 0000"
                    style={inputStyle}
                  />
                </div>

                <div className="checkout-card-row">
                  <div>
                    <label style={labelStyle}>Срок действия</label>
                    <input
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      value={expiry}
                      onChange={event => {
                        const digits = event.target.value.replace(/\D/g, '').slice(0, 4);
                        setExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
                      }}
                      placeholder="MM/YY"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>CVV</label>
                    <input
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      type="password"
                      value={cvv}
                      onChange={event => setCvv(event.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="•••"
                      style={inputStyle}
                    />
                  </div>
                </div>

                {error && (
                  <p style={{ color: '#D32F2F', background: '#FFEBEE', padding: '15px', borderLeft: '3px solid #D32F2F', fontSize: '13px', marginBottom: '20px' }}>
                    {error}
                  </p>
                )}

                <p style={{ color: '#999', fontSize: '11px', lineHeight: '1.6', marginBottom: '28px', background: '#FAFAFA', padding: '15px', border: '1px solid #EAEAEA' }}>
                  Это симуляция эквайринга для разработки. Данные карты не сохраняются и не отправляются в платёжную систему.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    width: '100%',
                    padding: '18px',
                    background: submitting ? '#E5DED5' : '#333',
                    color: submitting ? '#999' : '#fff',
                    border: 'none',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    cursor: submitting ? 'wait' : 'pointer',
                    transition: '0.2s',
                  }}
                >
                  {submitting ? 'Обрабатываем оплату…' : `Оплатить ${formatPrice(total)}`}
                </button>
              </form>
            </div>

            <aside className="checkout-summary-col">
              <div style={{ background: '#FAFAFA', padding: '24px', border: '1px solid #EAEAEA' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 400, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '24px', marginTop: 0 }}>
                  Ваш заказ
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '28px' }}>
                  {items.map(item => (
                    <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '14px', borderBottom: '1px solid #F0F0F0', paddingBottom: '15px' }}>
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ fontWeight: 400, display: 'block', marginBottom: '5px', wordBreak: 'break-word' }}>
                          {item.title}
                        </strong>
                        <span style={{ color: '#999', fontSize: '12px' }}>
                          {item.quantity} шт.{item.size ? ` · размер ${item.size}` : ''}
                        </span>
                      </div>
                      <strong style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                        {formatPrice(item.price * item.quantity)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid #EAEAEA', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px', color: '#777' }}>Итого</span>
                  <strong style={{ fontSize: '22px' }}>{formatPrice(total)}</strong>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}