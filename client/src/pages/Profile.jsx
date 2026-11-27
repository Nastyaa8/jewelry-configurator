import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { API_URL } from '..api.js';
const API_URL = '${API_URL}/api/orders/mine';
const ORDER_STEPS = ['Ожидает оплаты', 'Собирается на складе', 'В пути', 'Доставлен'];
const LEGACY_STATUS = { 'В обработке': 'Собирается на складе', 'Доставляется': 'В пути', 'Выполнен': 'Доставлен' };

function formatPrice(value) {
  return `${Number(value).toLocaleString('ru-RU')} ₽`;
}

export default function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user.token) {
      navigate('/login', { replace: true });
      return undefined;
    }
    let active = true;
    axios.get(API_URL, { headers: { Authorization: `Bearer ${user.token}` } })
      .then(({ data }) => {
        if (active && data.success) setOrders(data.data);
      })
      .catch(requestError => {
        if (!active) return;
        setError(requestError.response?.data?.message || 'Не удалось загрузить список заказов.');
        if (requestError.response?.status === 401) logout();
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user.token, navigate, logout]);

  const signOut = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <main className="profile-page">
      <div className="profile-content">
        <header className="profile-heading"><span className="checkout-kicker">Личный кабинет</span><h1>Добро пожаловать</h1></header>
        <section className="profile-account">
          <div><span className="profile-label">Аккаунт</span><strong>{user.email || 'Пользователь'}</strong></div>
          <div><span className="profile-label">Роль</span><strong>{user.role === 'admin' ? 'Администратор' : 'Покупатель'}</strong></div>
          <button type="button" onClick={signOut}>Выйти</button>
        </section>

        <section className="profile-orders">
          <div className="profile-orders__heading"><h2>Мои заказы</h2><Link to="/catalog">Продолжить покупки</Link></div>
          {loading ? <p className="profile-message">Загружаем ваши заказы…</p> : error ? <p className="profile-error" role="alert">{error}</p> : orders.length === 0 ? (
            <div className="profile-empty"><p>У вас пока нет заказов.</p><Link to="/catalog">Открыть каталог</Link></div>
          ) : (
            <div className="profile-order-list">{orders.map(order => {
              const paymentPending = order.paymentStatus !== 'paid';
              const normalizedStatus = LEGACY_STATUS[order.status] || order.status;
              const activeStep = paymentPending ? 0 : Math.max(1, ORDER_STEPS.indexOf(normalizedStatus));
              const status = paymentPending ? 'Ожидает оплаты' : (ORDER_STEPS.includes(normalizedStatus) ? normalizedStatus : ORDER_STEPS[1]);
              const lines = order.items?.length ? order.items : [{ title: `${order.metal} · ${order.gem}`, quantity: 1, price: order.price }];
              return <article className="profile-order" key={order._id}>
                <header className="profile-order__meta"><div><span className="profile-label">Заказ</span><strong>№{String(order._id).slice(-8).toUpperCase()}</strong></div><div><span className="profile-label">Дата</span><strong>{new Date(order.createdAt).toLocaleDateString('ru-RU')}</strong></div><div><span className="profile-label">Сумма</span><strong>{formatPrice(order.price)}</strong></div></header>
                <div className="profile-order__items">{lines.map((item, index) => <div key={`${item.productId || item.title}-${index}`}><span>{item.title} {item.quantity > 1 ? `× ${item.quantity}` : ''}</span><strong>{formatPrice(item.price * (item.quantity || 1))}</strong></div>)}</div>
                <div className="order-progress" aria-label={`Статус заказа: ${status}`}>
                  {ORDER_STEPS.map((step, index) => <div className={`order-progress__step${index <= activeStep ? ' is-complete' : ''}${index === activeStep ? ' is-current' : ''}`} key={step}>
                    <span className="order-progress__dot">{index < activeStep ? '✓' : index + 1}</span><span>{step}</span>
                  </div>)}
                </div>
                {order.paymentStatus !== 'paid' && <Link className="profile-pay-link" to="/checkout">Вернуться к оплате</Link>}
              </article>;
            })}</div>
          )}
        </section>
      </div>
    </main>
  );
}
