import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { useApp } from '../context/AppContext.jsx';
import { API_URL } from '../api.js';

const ORDER_STATUSES = ['Ожидает оплаты', 'Собирается на складе', 'В пути', 'Доставлен'];
const CATEGORIES = [
  ['rings', 'Кольца'],
  ['earrings', 'Серьги'],
  ['necklaces', 'Колье и подвески'],
  ['bracelets', 'Браслеты'],
];

// Светлые премиальные стили
const panelStyle = {
  background: '#FFFFFF',
  border: '1px solid #EAEAEA',
  borderRadius: 0,
  padding: 30,
  boxShadow: '0 10px 30px rgba(0,0,0,0.02)',
};
const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  border: '1px solid #EAEAEA',
  borderRadius: 0,
  background: '#FAFAFA',
  color: '#333',
  font: 'inherit',
  outline: 'none',
};
const btnStyle = {
  padding: '11px 16px',
  background: '#FAF8F5',
  color: '#333',
  border: '1px solid #D1C7B7',
  borderRadius: 0,
  cursor: 'pointer',
  textTransform: 'uppercase',
  fontSize: '11px',
  letterSpacing: '1px',
  fontWeight: 'bold',
  transition: '0.2s',
};

export default function AdminDashboard() {
  const { user, logout } = useApp();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'rings',
    price: '',
    metal: '',
    gem: '',
    description: '',
    images: '',
  });

  const activeToken = user?.token || localStorage.getItem('token');

  const api = useCallback(
    () =>
      axios.create({
        baseURL: API_URL,
        headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : {},
      }),
    [activeToken]
  );

  const loadTab = useCallback(
    async (selectedTab = tab) => {
      setLoading(true);
      setError('');
      try {
        const endpoint =
          selectedTab === 'orders'
            ? '/api/orders'
            : selectedTab === 'customers'
              ? '/api/admin/customers'
              : '/api/products';

        const { data } = await api().get(endpoint);
        const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];

        if (selectedTab === 'orders') setOrders(list);
        else if (selectedTab === 'customers') setCustomers(list);
        else setProducts(list);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Не удалось загрузить данные');
        if (requestError.response?.status === 401 || requestError.response?.status === 403) {
          logout();
        }
      } finally {
        setLoading(false);
      }
    },
    [api, logout, tab]
  );

  useEffect(() => {
    loadTab(tab);
  }, [tab, loadTab]);

  const updateStatus = async (orderId, status) => {
    setError('');
    try {
      const { data } = await api().patch(`/api/admin/orders/${orderId}/status`, { status });
      setOrders(current =>
        current.map(order => (order._id === orderId ? data.data || { ...order, status } : order))
      );
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось изменить статус');
    }
  };

  const createProduct = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    const images = form.images
      .split(/\r?\n|,/)
      .map(url => url.trim())
      .filter(Boolean);
    try {
      const { data } = await api().post('/api/admin/products', {
        ...form,
        price: Number(form.price),
        images,
      });
      if (data?.data) {
        setProducts(current => [data.data, ...current]);
      } else {
        await loadTab('products');
      }
      setMessage('Товар добавлен в каталог.');
      setForm({ title: '', category: 'rings', price: '', metal: '', gem: '', description: '', images: '' });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось создать товар');
    } finally {
      setSaving(false);
    }
  };

  const updateCustomer = async (customerId, update) => {
    setError('');
    try {
      const { data } = await api().patch(`/api/admin/customers/${customerId}`, update);
      setCustomers(current =>
        current.map(customer =>
          customer._id === customerId ? data.data || { ...customer, ...update } : customer
        )
      );
      setMessage('Данные аккаунта обновлены.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось обновить аккаунт');
    }
  };

  const deleteCustomer = async (customer) => {
    if (!window.confirm(`Удалить аккаунт ${customer.email}? Это действие необратимо.`)) return;
    setError('');
    try {
      await api().delete(`/api/admin/customers/${customer._id}`);
      setCustomers(current => current.filter(entry => entry._id !== customer._id));
      setMessage(`Аккаунт ${customer.email} удалён.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось удалить аккаунт');
    }
  };

  const tabs = [
    ['orders', 'Заказы'],
    ['products', 'Товары'],
    ['customers', 'Клиенты'],
  ];

  return (
    <main
      style={{
        maxWidth: 1200,
        minHeight: '100vh',
        margin: '0 auto',
        padding: '140px 28px 80px',
        color: '#333',
        background: '#FAFAFA',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'end',
          gap: 20,
          flexWrap: 'wrap',
          marginBottom: 40,
        }}
      >
        <div>
          <p
            style={{
              color: '#999',
              fontSize: 11,
              letterSpacing: '2px',
              textTransform: 'uppercase',
              marginBottom: 10,
            }}
          >
            Adamas · управление
          </p>
          <h1 style={{ fontSize: 32, fontWeight: 300, margin: 0 }}>Панель администратора</h1>
        </div>
        <button type="button" onClick={() => loadTab(tab)} style={btnStyle}>
          Обновить данные
        </button>
      </div>

      <div
        role="tablist"
        style={{
          display: 'flex',
          gap: 20,
          borderBottom: '1px solid #EAEAEA',
          marginBottom: 40,
          overflowX: 'auto',
        }}
      >
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => {
              setTab(key);
              setMessage('');
              setError('');
            }}
            style={{
              padding: '0 0 15px 0',
              border: 0,
              borderBottom: tab === key ? '2px solid #333' : '2px solid transparent',
              background: 'transparent',
              color: tab === key ? '#333' : '#999',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              textTransform: 'uppercase',
              fontSize: '13px',
              letterSpacing: '1px',
              fontWeight: tab === key ? 'bold' : 'normal',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          style={{
            color: '#D32F2F',
            marginBottom: 18,
            background: '#FFEBEE',
            padding: '10px 15px',
            borderLeft: '4px solid #D32F2F',
          }}
        >
          {error}
        </p>
      )}
      {message && (
        <p
          role="status"
          style={{
            color: '#388E3C',
            marginBottom: 18,
            background: '#E8F5E9',
            padding: '10px 15px',
            borderLeft: '4px solid #388E3C',
          }}
        >
          {message}
        </p>
      )}

      {tab === 'orders' && (
        <section style={panelStyle}>
          {loading ? (
            <p style={{ color: '#999' }}>Загрузка…</p>
          ) : orders.length === 0 ? (
            <p style={{ color: '#999' }}>Заказов пока нет.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  minWidth: 720,
                  borderCollapse: 'collapse',
                  textAlign: 'left',
                  fontSize: 14,
                }}
              >
                <thead>
                  <tr
                    style={{
                      color: '#999',
                      borderBottom: '1px solid #EAEAEA',
                      textTransform: 'uppercase',
                      fontSize: '11px',
                      letterSpacing: '1px',
                    }}
                  >
                    {['Заказ / покупатель', 'Украшение', 'Дата', 'Сумма', 'Статус'].map(label => (
                      <th key={label} style={{ padding: '15px 10px', fontWeight: 'bold' }}>
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order._id} style={{ borderBottom: '1px solid #F5F5F5' }}>
                      <td style={{ padding: '20px 10px' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                          {String(order._id || '').slice(-8).toUpperCase()}
                        </div>
                        <small style={{ color: '#999' }}>{order.customerEmail || 'Гость'}</small>
                      </td>
                      <td style={{ padding: '20px 10px', color: '#666', maxWidth: '250px' }}>
                        {order.items?.length
                          ? order.items
                              .map(
                                item =>
                                  `${item.title}${item.quantity > 1 ? ` × ${item.quantity}` : ''}`
                              )
                              .join(', ')
                          : `${order.metal} · ${order.gem}`}
                      </td>
                      <td style={{ padding: '20px 10px', color: '#999' }}>
                        {order.createdAt ? new Date(order.createdAt).toLocaleString('ru-RU') : '—'}
                      </td>
                      <td style={{ padding: '20px 10px', fontWeight: 'bold' }}>
                        {Number(order.price).toLocaleString('ru-RU')} ₽
                      </td>
                      <td style={{ padding: '20px 10px' }}>
                        <select
                          aria-label={`Статус заказа ${order._id}`}
                          value={
                            ORDER_STATUSES.includes(order.status)
                              ? order.status
                              : ORDER_STATUSES[0]
                          }
                          onChange={event => updateStatus(order._id, event.target.value)}
                          style={{ ...inputStyle, width: 'auto', minWidth: 150, padding: '8px 10px' }}
                        >
                          {ORDER_STATUSES.map(status => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'customers' && (
        <section style={panelStyle}>
          {loading ? (
            <p style={{ color: '#999' }}>Загрузка…</p>
          ) : customers.length === 0 ? (
            <p style={{ color: '#999' }}>Пользователей пока нет.</p>
          ) : (
            <div style={{ display: 'grid', gap: 15 }}>
              {customers.map(customer => (
                <div
                  key={customer._id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(180px, 1fr) auto auto auto',
                    alignItems: 'center',
                    gap: 15,
                    padding: '20px',
                    background: '#FAFAFA',
                    border: '1px solid #EAEAEA',
                  }}
                >
                  <div>
                    <strong>{customer.email}</strong>
                    <div style={{ color: '#999', fontSize: 12, marginTop: 5 }}>
                      {customer.createdAt
                        ? new Date(customer.createdAt).toLocaleDateString('ru-RU')
                        : ''}{' '}
                      ·{' '}
                      <span style={{ color: customer.isBlocked ? '#D32F2F' : '#388E3C' }}>
                        {customer.isBlocked ? 'Заблокирован' : 'Активен'}
                      </span>
                    </div>
                  </div>
                  <select
                    aria-label={`Роль пользователя ${customer.email}`}
                    value={customer.role}
                    onChange={event => updateCustomer(customer._id, { role: event.target.value })}
                    style={{ ...inputStyle, width: 'auto' }}
                  >
                    <option value="user">Покупатель</option>
                    <option value="admin">Администратор</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => updateCustomer(customer._id, { isBlocked: !customer.isBlocked })}
                    style={{ ...btnStyle, border: '1px solid #EAEAEA', background: '#FFF' }}
                  >
                    {customer.isBlocked ? 'Разблокировать' : 'Заблокировать'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCustomer(customer)}
                    style={{
                      ...btnStyle,
                      border: '1px solid #FFEBEE',
                      background: '#FFF',
                      color: '#D32F2F',
                    }}
                  >
                    Удалить
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'products' && (
        <section style={{ ...panelStyle, maxWidth: 900 }}>
          <div style={{ display: 'grid', gap: 10, marginBottom: 40 }}>
            {products.map(product => (
              <div
                key={product._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 16,
                  alignItems: 'center',
                  padding: '15px',
                  background: '#FAFAFA',
                  border: '1px solid #EAEAEA',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt=""
                      style={{ width: 50, height: 50, objectFit: 'cover' }}
                    />
                  ) : (
                    <span style={{ width: 50, height: 50, background: '#EAEAEA' }} />
                  )}
                  <div>
                    <strong style={{ fontSize: 14, fontWeight: 400 }}>{product.title}</strong>
                    <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                      {product.category} · {product.images?.length || 0} фото
                    </div>
                  </div>
                </div>
                <span style={{ fontWeight: 'bold', fontSize: 14, whiteSpace: 'nowrap' }}>
                  {Number(product.price).toLocaleString('ru-RU')} ₽
                </span>
              </div>
            ))}
            {!loading && products.length === 0 && (
              <p style={{ color: '#999' }}>В каталоге пока нет товаров.</p>
            )}
          </div>

          <h2 style={{ fontSize: 20, fontWeight: 300, marginBottom: 10 }}>Добавить товар</h2>
          <p style={{ color: '#999', fontSize: 13, marginBottom: 25 }}>
            Вставьте публичные HTTPS-ссылки на изображения (по одной в строке или через запятую).
          </p>
          <form
            onSubmit={createProduct}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 20,
            }}
          >
            <label
              style={{
                gridColumn: '1 / -1',
                color: '#777',
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              Название
              <input
                required
                maxLength={120}
                value={form.title}
                onChange={event => setForm({ ...form, title: event.target.value })}
                style={{ ...inputStyle, marginTop: 10 }}
              />
            </label>
            <label
              style={{
                color: '#777',
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              Категория
              <select
                value={form.category}
                onChange={event => setForm({ ...form, category: event.target.value })}
                style={{ ...inputStyle, marginTop: 10 }}
              >
                {CATEGORIES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label
              style={{
                color: '#777',
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              Цена, ₽
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.price}
                onChange={event => setForm({ ...form, price: event.target.value })}
                style={{ ...inputStyle, marginTop: 10 }}
              />
            </label>
            <label
              style={{
                color: '#777',
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              Металл
              <input
                required
                maxLength={80}
                value={form.metal}
                onChange={event => setForm({ ...form, metal: event.target.value })}
                style={{ ...inputStyle, marginTop: 10 }}
              />
            </label>
            <label
              style={{
                color: '#777',
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              Камень
              <input
                required
                maxLength={80}
                value={form.gem}
                onChange={event => setForm({ ...form, gem: event.target.value })}
                style={{ ...inputStyle, marginTop: 10 }}
              />
            </label>
            <label
              style={{
                gridColumn: '1 / -1',
                color: '#777',
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              Описание
              <textarea
                rows="4"
                maxLength={3000}
                value={form.description}
                onChange={event => setForm({ ...form, description: event.target.value })}
                style={{ ...inputStyle, resize: 'vertical', marginTop: 10 }}
              />
            </label>
            <label
              style={{
                gridColumn: '1 / -1',
                color: '#777',
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              Ссылки на изображения
              <textarea
                rows="4"
                value={form.images}
                onChange={event => setForm({ ...form, images: event.target.value })}
                placeholder="https://…"
                style={{ ...inputStyle, resize: 'vertical', marginTop: 10 }}
              />
            </label>
            <button
              disabled={saving}
              type="submit"
              style={{
                ...btnStyle,
                gridColumn: '1 / -1',
                padding: 16,
                background: saving ? '#E5DED5' : '#333',
                color: saving ? '#999' : '#FFF',
                border: 'none',
                cursor: saving ? 'wait' : 'pointer',
              }}
            >
              {saving ? 'Сохраняем…' : 'Создать товар'}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}