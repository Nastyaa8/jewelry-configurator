import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../api.js';
import { useApp } from '../context/AppContext.jsx';

export default function Login() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const { setSession } = useApp();

  const redirectTo = location.state?.from || '/profile';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!cleanEmail || !password) {
      setError('Введите email и пароль.');
      return;
    }

    if (mode === 'register') {
      if (!cleanName) {
        setError('Введите ваше имя.');
        return;
      }
      if (password.length < 10) {
        setError('Пароль должен содержать минимум 10 символов.');
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === 'register') {
        await axios.post(`${API_URL}/api/auth/register`, {
          name: cleanName,
          email: cleanEmail,
          password,
        });
      }

      const { data } = await axios.post(`${API_URL}/api/auth/login`, {
        email: cleanEmail,
        password,
      });

      const token = data?.token || data?.data?.token;
      const role = data?.role || data?.user?.role || data?.data?.role || 'user';
      const userEmail = data?.email || data?.user?.email || data?.data?.email || cleanEmail;
      const wishlist = Array.isArray(data?.wishlist)
        ? data.wishlist
        : Array.isArray(data?.user?.wishlist)
          ? data.user.wishlist
          : [];

      if (token) {
        setSession({
          token,
          role,
          email: userEmail,
          name: data?.name || data?.user?.name || data?.data?.name || cleanName,
          phone: data?.phone || data?.user?.phone || data?.data?.phone || '',
          address: data?.address || data?.user?.address || data?.data?.address || '',
          city: data?.city || data?.user?.city || data?.data?.city || '',
          wishlist,
        });
        navigate(redirectTo, { replace: true });
      } else {
        setError(data?.message || 'Не удалось выполнить вход. Проверьте данные.');
      }
    } catch (err) {
      const serverMsg = err.response?.data?.message || err.response?.data?.error;
      setError(
        serverMsg ||
          (mode === 'login'
            ? 'Неверный e-mail или пароль.'
            : 'Не удалось создать аккаунт. Попробуйте другой e-mail.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-container">
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          className="auth-back-btn"
        >
          ← Назад
        </button>

        <div className="auth-grid">
          <section className="auth-form-panel">
            <span className="auth-eyebrow">Личный кабинет · Adamas</span>
            <h1 className="auth-title">
              {mode === 'login' ? 'Вход в аккаунт' : 'Создание аккаунта'}
            </h1>
            <p className="auth-subtitle">
              {mode === 'login'
                ? 'Войдите, чтобы открыть сохранённые украшения, историю заказов и персональные эскизы.'
                : 'Зарегистрируйтесь, чтобы сохранять избранные изделия и оформлять заказы в один клик.'}
            </p>

            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
              >
                Вход
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`auth-tab ${mode === 'register' ? 'is-active' : ''}`}
              >
                Регистрация
              </button>
            </div>

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              {mode === 'register' && (
                <div className="auth-field">
                  <label htmlFor="auth-name" className="auth-label">Имя</label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Анастасия"
                    className="auth-input"
                  />
                </div>
              )}

              <div className="auth-field">
                <label htmlFor="auth-email" className="auth-label">Электронная почта</label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="auth-input"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="auth-password" className="auth-label">Пароль</label>
                <div className="auth-input-wrap">
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={mode === 'register' ? 10 : 6}
                    maxLength={128}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'Минимум 10 символов' : 'Введите пароль'}
                    className="auth-input"
                    style={{ paddingRight: '78px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="auth-password-toggle"
                  >
                    {showPassword ? 'Скрыть' : 'Показать'}
                  </button>
                </div>
              </div>

              {error && <div className="auth-error">{error}</div>}

              <button
                type="submit"
                disabled={loading}
                className="auth-submit-btn"
              >
                {loading
                  ? 'Подождите…'
                  : mode === 'login'
                    ? 'Войти в кабинет'
                    : 'Создать аккаунт'}
              </button>
            </form>

            <div className="auth-switch-hint">
              <span>
                {mode === 'login' ? 'Впервые в ювелирном доме Adamas?' : 'Уже есть личный кабинет?'}
              </span>
              <button
                type="button"
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                className="auth-switch-link"
              >
                {mode === 'login' ? 'Зарегистрироваться' : 'Войти'}
              </button>
            </div>
          </section>

          <aside className="auth-aside">
            <div>
              <span className="auth-aside__badge">Adamas Privé</span>
              <h2 className="auth-aside__title">
                Привилегии вашего ювелирного профиля
              </h2>
              <p className="auth-aside__lead">
                Ваш личный кабинет объединяет подборки украшений, индивидуальные конфигурации и сопровождение каждого заказа.
              </p>

              <ul className="auth-perks">
                <li className="auth-perk">
                  <span className="auth-perk__mark">◆</span>
                  <span>Синхронизация списка желаний на всех ваших устройствах</span>
                </li>
                <li className="auth-perk">
                  <span className="auth-perk__mark">◆</span>
                  <span>Сохранение авторских колец, созданных в 3D-ателье</span>
                </li>
                <li className="auth-perk">
                  <span className="auth-perk__mark">◆</span>
                  <span>Статусы доставки, сертификаты подлинности и история покупок</span>
                </li>
                <li className="auth-perk">
                  <span className="auth-perk__mark">◆</span>
                  <span>Ускоренное оформление заказа в фирменной упаковке</span>
                </li>
              </ul>
            </div>

            <div className="auth-aside__footer">
              Каждое изделие Adamas сопровождается пожизненной гарантией подлинности металла и драгоценных вставок.
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
