import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useCart } from './CartContext.jsx';
import { useFavorites } from './FavoritesContext.jsx';
import { API_URL } from '../api.js';
const AppContext = createContext(null);

function getStoredUser() {
  return {
    token: localStorage.getItem('token'),
    role: localStorage.getItem('role'),
    email: localStorage.getItem('email'),
  };
}

export function AppProvider({ children }) {
  const cart = useCart();
  const favorites = useFavorites();
  const { replaceFavorites, setSessionToken } = favorites;
  const [user, setUser] = useState(getStoredUser);

  useEffect(() => {
    if (!user.token) return;
    let active = true;
    let retryTimer;
    axios.get(`${API_URL}/api/auth/me`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then(({ data }) => {
        if (!active || !data.success) return;
        setUser(current => ({ ...current, role: data.data.role, email: data.data.email }));
        replaceFavorites(data.data.wishlist);
        setSessionToken(user.token, data.data.wishlist);
        localStorage.setItem('role', data.data.role);
        localStorage.setItem('email', data.data.email);
      })
      .catch(() => {
        if (!active) return;
        retryTimer = setTimeout(() => {
          if (!active) return;
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          localStorage.removeItem('email');
          setUser({ token: null, role: null, email: null });
        }, 1000);
      });
    return () => { active = false; clearTimeout(retryTimer); };
  }, [user.token, replaceFavorites, setSessionToken]);

  const setSession = useCallback((session) => {
    const nextUser = {
      token: session?.token || null,
      role: session?.role || null,
      email: session?.email || null,
    };
    for (const key of ['token', 'role', 'email']) {
      if (nextUser[key]) localStorage.setItem(key, nextUser[key]);
      else localStorage.removeItem(key);
    }
    setUser(nextUser);
    setSessionToken(nextUser.token, session?.wishlist);
    if (session && Array.isArray(session.wishlist)) replaceFavorites(session.wishlist);
  }, [replaceFavorites, setSessionToken]);
  const logout = useCallback(() => setSession(null), [setSession]);

  const value = useMemo(() => ({ ...cart, ...favorites, user, setSession, logout }), [cart, favorites, user, setSession, logout]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp должен использоваться внутри AppProvider');
  return context;
}
