import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'adamas-cart-v1';

function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value.filter(item => item && item.key && Number.isFinite(item.price) && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);
  const [isOpen, setIsOpen] = useState(false);

  const updateItems = useCallback((updater) => {
    setItems(current => {
      const next = updater(current);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (error) {
        console.error('Не удалось сохранить корзину локально:', error);
      }
      return next;
    });
  }, []);

  const addItem = useCallback((product, options = {}) => {
    const productId = product?._id || product?.id;
    const price = Number(product?.price);
    if (!productId || !Number.isFinite(price) || price < 0) return;

    const isCustom = Boolean(product.isCustom || productId === 'custom-ring');
    const metalCode = options.metalCode || options.metal || '';
    const gemCode = options.gemCode || options.gem || '';
    const configKey = isCustom ? `${metalCode}-${gemCode}` : (options.configuration || '');
    const key = `${productId}:${options.size || ''}:${configKey}`;

    const item = {
      key,
      productId: String(productId),
      title: product.title || 'Украшение',
      image: product.images?.[0] || '',
      metal: product.metal || options.metal || '',
      gem: product.gem || options.gem || '',
      metalCode,
      gemCode,
      isCustom,
      size: options.size || '',
      price,
    };

    updateItems(current => {
      const existing = current.find(entry => entry.key === key);
      return existing
        ? current.map(entry => entry.key === key ? { ...entry, quantity: entry.quantity + 1 } : entry)
        : [...current, { ...item, quantity: 1 }];
    });

    window.dispatchEvent(new CustomEvent('adamas:cart-added', {
      detail: { productId: String(productId) },
    }));

    setIsOpen(true);
  }, [updateItems]);

  const setQuantity = useCallback((key, quantity) => {
    updateItems(current => quantity <= 0
      ? current.filter(item => item.key !== key)
      : current.map(item => item.key === key ? { ...item, quantity: Math.floor(quantity) } : item));
  }, [updateItems]);

  const removeItem = useCallback(key => updateItems(current => current.filter(item => item.key !== key)), [updateItems]);
  const clearCart = useCallback(() => updateItems(() => []), [updateItems]);

  const value = useMemo(() => ({
    items, isOpen, setIsOpen, addItem, setQuantity, removeItem, clearCart,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    total: items.reduce((total, item) => total + item.price * item.quantity, 0),
  }), [items, isOpen, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart должен использоваться внутри CartProvider');
  return context;
}