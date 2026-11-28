import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../api.js';

const FavoritesContext = createContext(null);
const STORAGE_KEY = 'adamas-favorites-v1';

function readFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }) {
  const [favoriteIds, setFavoriteIds] = useState(readFavorites);
  const sessionToken = useRef(localStorage.getItem('token'));
  const pendingSave = useRef(null);

  const setSessionToken = useCallback((token, ids) => {
    const validToken = token && token !== 'null' && token !== 'undefined' ? token : null;
    sessionToken.current = validToken;

    if (!validToken) {
      if (Array.isArray(ids)) {
        setFavoriteIds(ids.filter(id => typeof id === 'string').map(String));
      }
      return;
    }

    if (Array.isArray(ids)) {
      const incomingIds = ids.filter(id => typeof id === 'string').map(String);
      setFavoriteIds(current => Array.from(new Set([...current, ...incomingIds])));
    }
  }, []);

  const toggleFavorite = useCallback((id) => {
    if (!id) return;
    const targetId = String(id);
    setFavoriteIds(current =>
      current.includes(targetId)
        ? current.filter(favoriteId => favoriteId !== targetId)
        : [...current, targetId]
    );
  }, []);

  const isFavorite = useCallback(
    id => favoriteIds.includes(String(id)),
    [favoriteIds]
  );

  const replaceFavorites = useCallback(
    ids => setFavoriteIds(Array.isArray(ids) ? ids.filter(id => typeof id === 'string').map(String) : []),
    []
  );

  useEffect(() => {
    const handleCartAdded = (event) => {
      const addedProductId = event.detail?.productId;
      if (!addedProductId) return;
      const targetId = String(addedProductId);

      setFavoriteIds(current =>
        current.includes(targetId)
          ? current.filter(favoriteId => favoriteId !== targetId)
          : current
      );
    };

    window.addEventListener('adamas:cart-added', handleCartAdded);
    return () => window.removeEventListener('adamas:cart-added', handleCartAdded);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch (error) {
      console.error('Не удалось сохранить избранное:', error);
    }
  }, [favoriteIds]);

  useEffect(() => {
    const rawToken = sessionToken.current || localStorage.getItem('token');
    const token = rawToken && rawToken !== 'null' && rawToken !== 'undefined' ? rawToken : null;
    if (!token) return undefined;

    if (pendingSave.current) clearTimeout(pendingSave.current);
    pendingSave.current = setTimeout(async () => {
      try {
        const mongoIds = favoriteIds.filter(id => /^[a-f\d]{24}$/i.test(String(id)));
        await axios.put(
          `${API_URL}/api/auth/wishlist`,
          { ids: mongoIds },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (error) {
        console.error('Не удалось синхронизировать избранное с аккаунтом:', error);
      }
    }, 300);

    return () => clearTimeout(pendingSave.current);
  }, [favoriteIds]);

  const value = useMemo(
    () => ({ favoriteIds, toggleFavorite, isFavorite, replaceFavorites, setSessionToken }),
    [favoriteIds, toggleFavorite, isFavorite, replaceFavorites, setSessionToken]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export const FavoritesBridge = ({ children }) => children;

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites должен использоваться внутри FavoritesProvider');
  return context;
}