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
    sessionToken.current = token || null;
    if (Array.isArray(ids)) setFavoriteIds(ids);
  }, []);

  const toggleFavorite = useCallback((id) => {
    if (!id) return;
    setFavoriteIds(current => {
      const next = current.includes(String(id))
        ? current.filter(favoriteId => favoriteId !== String(id))
        : [...current, String(id)];
      return next;
    });
  }, []);
  const isFavorite = useCallback(id => favoriteIds.includes(String(id)), [favoriteIds]);
  const replaceFavorites = useCallback(ids => setFavoriteIds(Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : []), []);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch (error) {
      console.error('Не удалось сохранить избранное:', error);
    }
  }, [favoriteIds]);

  useEffect(() => {
    const token = sessionToken.current;
    if (!token) return undefined;
    if (pendingSave.current) clearTimeout(pendingSave.current);
    pendingSave.current = setTimeout(async () => {
      try {
        await axios.put(`${API_URL}/api/auth/wishlist`, { ids: favoriteIds }, { headers: { Authorization: `Bearer ${token}` } });
      } catch (error) {
        console.error('Не удалось синхронизировать избранное с аккаунтом:', error);
      }
    }, 400);
    return () => clearTimeout(pendingSave.current);
  }, [favoriteIds]);

  const value = useMemo(() => ({ favoriteIds, toggleFavorite, isFavorite, replaceFavorites, setSessionToken }), [favoriteIds, toggleFavorite, isFavorite, replaceFavorites, setSessionToken]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export const FavoritesBridge = ({ children }) => children;

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites должен использоваться внутри FavoritesProvider');
  return context;
}
