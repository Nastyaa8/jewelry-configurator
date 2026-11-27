import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useApp } from '../context/AppContext.jsx';
import { API_URL } from '../api.js';
export default function Login() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();
  const { setSession } = useApp();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const endpoint = isLoginMode ? `${API_URL}/api/auth/login` : `${API_URL}/api/auth/register`;

    try {
      const response = await axios.post(endpoint, { email, password });
      if (response.data.success) {
        if (isLoginMode) {
          setSession(response.data);
          navigate(response.data.role === 'admin' ? '/admin' : '/', { replace: true });
        } else {
          setNotice('Регистрация прошла успешно. Теперь вы можете войти.');
          setIsLoginMode(true);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Произошла ошибка соединения с сервером');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        
        <h2 style={{ fontSize: '24px', fontWeight: 300, textAlign: 'center', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px' }}>
          {isLoginMode ? 'Вход в систему' : 'Регистрация'}
        </h2>
        <p style={{ textAlign: 'center', color: '#888', fontSize: '13px', marginBottom: '30px' }}>
          {isLoginMode ? 'Введите данные вашей учетной записи' : 'Создайте новый аккаунт для покупок'}
        </p>

        {error && (
          <div style={{ background: 'rgba(255, 68, 68, 0.1)', border: '1px solid #ff4444', color: '#ff4444', padding: '12px', borderRadius: '8px', fontSize: '13px', marginBottom: '20px', textAlign: 'center' }}>
            {error}
          </div>
        )}
        {notice && <div role="status" style={{ background: 'rgba(80, 150, 115, 0.12)', border: '1px solid #78a98b', color: '#4f8064', padding: 12, borderRadius: 8, fontSize: 13, marginBottom: 20, textAlign: 'center' }}>{notice}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
              placeholder="example@adamas.ru"
              style={{ width: '100%', padding: '14px', background: '#0a0a0a', border: '1px solid #333', borderRadius: '8px', color: '#fff', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Пароль</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              placeholder="••••••••"
              style={{ width: '100%', padding: '14px', background: '#0a0a0a', border: '1px solid #333', borderRadius: '8px', color: '#fff', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }}
            />
          </div>

          <button 
            type="submit" 
            style={{ width: '100%', padding: '16px', background: '#e5c158', color: '#000', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', cursor: 'pointer', transition: 'background 0.3s', marginTop: '10px' }}
            onMouseOver={e => e.target.style.background = '#fff'}
            onMouseOut={e => e.target.style.background = '#e5c158'}
          >
            {isLoginMode ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '25px', fontSize: '13px', color: '#888' }}>
          {isLoginMode ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}{' '}
          <span 
            onClick={() => { setIsLoginMode(!isLoginMode); setError(''); setNotice(''); }}
            role="button"
            tabIndex={0}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setIsLoginMode(!isLoginMode); setError(''); setNotice(''); } }}
            style={{ color: '#e5c158', cursor: 'pointer', textDecoration: 'underline' }}
          >
            {isLoginMode ? 'Зарегистрироваться' : 'Войти'}
          </span>
        </div>

      </div>
    </div>
  );
}
