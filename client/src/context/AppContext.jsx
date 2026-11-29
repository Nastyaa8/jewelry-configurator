import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useCart } from './CartContext.jsx';
import { useFavorites } from './FavoritesContext.jsx';
import { API_URL } from '../api.js';

const AppContext = createContext(null);

function getStoredUser() {
  const token = localStorage.getItem('token');
  let parsedUser = null;
  try {
    parsedUser = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    parsedUser = null;
  }

  return {
    token: token && token !== 'null' && token !== 'undefined' ? token : null,
    role: localStorage.getItem('role') || parsedUser?.role || null,
    email: localStorage.getItem('email') || parsedUser?.email || null,
    name: parsedUser?.name || '',
    phone: parsedUser?.phone || '',
    address: parsedUser?.address || '',
    city: parsedUser?.city || '',
  };
}

export function AppProvider({ children }) {
  const cart = useCart();
  const favorites = useFavorites();
  const { setSessionToken } = favorites;
  const [user, setUser] = useState(getStoredUser);

  useEffect(() => {
    if (!user.token) return undefined;
    let active = true;

    axios
      .get(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${user.token}` },
      })
      .then(({ data }) => {
        if (!active || !data?.success) return;
        const nextRole = data.data.role || 'user';
        const nextEmail = data.data.email || '';

        const nextProfile = {
          name: data.data.name || '',
          email: nextEmail,
          phone: data.data.phone || '',
          address: data.data.address || '',
          city: data.data.city || '',
          role: nextRole,
        };
        setUser(current => ({ ...current, ...nextProfile }));
        localStorage.setItem('role', nextRole);
        localStorage.setItem('email', nextEmail);
        localStorage.setItem('user', JSON.stringify(nextProfile));

        const serverWishlist = Array.isArray(data.data.wishlist) ? data.data.wishlist.map(String) : [];
        setSessionToken(user.token, serverWishlist);
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          localStorage.removeItem('email');
          localStorage.removeItem('user');
          setUser({ token: null, role: null, email: null });
          setSessionToken(null, []);
        }
      });

    return () => {
      active = false;
    };
  }, [user.token, setSessionToken]);

  const setSession = useCallback(
    (session) => {
      const nextUser = {
        token: session?.token || null,
        role: session?.role || null,
        email: session?.email || null,
        name: session?.name || '',
        phone: session?.phone || '',
        address: session?.address || '',
        city: session?.city || '',
      };

      for (const key of ['token', 'role', 'email']) {
        if (nextUser[key]) localStorage.setItem(key, nextUser[key]);
        else localStorage.removeItem(key);
      }

      if (nextUser.token && nextUser.email) {
        localStorage.setItem('user', JSON.stringify({
          name: nextUser.name,
          email: nextUser.email,
          phone: nextUser.phone,
          address: nextUser.address,
          city: nextUser.city,
          role: nextUser.role || 'user',
        }));
      } else {
        localStorage.removeItem('user');
      }

      setUser(nextUser);
      setSessionToken(nextUser.token, Array.isArray(session?.wishlist) ? session.wishlist : undefined);
    },
    [setSessionToken]
  );

  const logout = useCallback(() => setSession(null), [setSession]);

  const value = useMemo(
    () => ({ ...cart, ...favorites, user, setSession, logout }),
    [cart, favorites, user, setSession, logout]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp должен использоваться внутри AppProvider');
  return context;
}
