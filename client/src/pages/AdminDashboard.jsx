import { useCallback, useEffect, useMemo, useState } from 'react';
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

const EMPTY_PRODUCT_FORM = {
  title: '',
  category: 'rings',
  price: '',
  metal: '',
  gem: '',
  description: '',
  images: '',
};

const EMPTY_COLLECTION_FORM = {
  title: '',
  slug: '',
  subtitle: '',
  description: '',
  coverImage: '',
  productIds: [],
  isFeatured: false,
};

const panelStyle = {
  background: '#FFFFFF',
  border: '1px solid #EAEAEA',
  borderRadius: 0,
  padding: 30,
  boxShadow: '0 10px 30px rgba(0,0,0,0.02)',
};
const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  border: '1px solid #EAEAEA',
  borderRadius: 0,
  background: '#FAFAFA',
  color: '#333',
  font: 'inherit',
  outline: 'none',
};
const btnStyle = {
  padding: '10px 14px',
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

function parseImageUrls(rawImages) {
  if (Array.isArray(rawImages)) {
    return rawImages.map(item => String(item || '').trim()).filter(Boolean);
  }
  return String(rawImages || '')
    .split(/\r?\n|,/)
    .map(item => item.trim())
    .filter(Boolean);
}

function resolveImageUrl(src) {
  const value = String(src || '').trim();
  if (!value) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(value)) return value;

  const normalizedPath = value.startsWith('/') ? value : `/${value}`;

  // Только загруженные через multer файлы (/uploads/...) идут с бэкенда (API_URL)
  if (/^\/uploads(\/|$)/i.test(normalizedPath)) {
    const base = String(API_URL || '').replace(/\/+$/, '');
    return base ? `${base}${normalizedPath}` : normalizedPath;
  }

  // Остальные пути (например, /images/catalog/...) остаются на фронтенде (localhost:5173)
  return normalizedPath;
}

export default function AdminDashboard() {
  const { user, logout } = useApp();
  const [tab, setTab] = useState('orders');

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [collections, setCollections] = useState([]);
  const [collectionCount, setCollectionCount] = useState(0);
  const [collectionProductSearch, setCollectionProductSearch] = useState('');
  const [mailForm, setMailForm] = useState({
    host: '',
    port: 587,
    secure: false,
    user: '',
    pass: '',
    from: '',
    hasPassword: false,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Загрузка картинок товара через проводник / drag-and-drop
  const [uploadingImages, setUploadingImages] = useState(false);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');

  // Фильтры и поиск
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerFilter, setCustomerFilter] = useState('all');

  // Массовый выбор и массовые действия
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);
  const [bulkOrderStatus, setBulkOrderStatus] = useState('Собирается на складе');
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [bulkProductCategory, setBulkProductCategory] = useState('');
  const [bulkPricePercent, setBulkPricePercent] = useState('');

  // Модалка деталей заказа
  const [inspectedOrder, setInspectedOrder] = useState(null);

  // Форма создания / редактирования товара
  const [editingProductId, setEditingProductId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);

  // Форма создания / редактирования коллекции
  const [editingCollectionId, setEditingCollectionId] = useState(null);
  const [collectionForm, setCollectionForm] = useState(EMPTY_COLLECTION_FORM);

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
        if (selectedTab === 'mail') {
          const { data } = await api().get('/api/admin/mail-settings');
          const s = data?.data || {};
          setMailForm({
            host: s.host || '',
            port: s.port || 587,
            secure: Boolean(s.secure),
            user: s.user || '',
            pass: '',
            from: s.from || '',
            hasPassword: Boolean(s.hasPassword),
          });
          return;
        }

        if (selectedTab === 'collections') {
          const [colRes, prodRes, countRes] = await Promise.all([
            api().get('/api/admin/collections'),
            api().get('/api/admin/products'),
            api().get('/api/admin/collections/count'),
          ]);
          const colList = Array.isArray(colRes.data?.data) ? colRes.data.data : [];
          const prodList = Array.isArray(prodRes.data?.data) ? prodRes.data.data : [];
          setCollections(colList);
          setCollectionCount(Number(countRes.data?.data?.count) || 0);
          if (prodList.length > 0) setProducts(prodList);
          return;
        }

        const endpoint =
          selectedTab === 'orders'
            ? '/api/admin/orders'
            : selectedTab === 'customers'
              ? '/api/admin/customers'
              : '/api/admin/products';

        const { data } = await api().get(endpoint);
        const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];

        if (selectedTab === 'orders') {
          setOrders(list);
          setSelectedOrderIds([]);
        } else if (selectedTab === 'customers') {
          setCustomers(list);
        } else {
          setProducts(list);
          setSelectedProductIds([]);
        }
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

  // Заказы
  const updateStatus = async (orderId, status) => {
    setError('');
    setMessage('');
    try {
      const { data } = await api().patch(`/api/admin/orders/${orderId}/status`, { status });
      const updated = data?.data;
      setOrders(current =>
        current.map(order =>
          order._id === orderId ? { ...order, ...(updated || {}), status } : order
        )
      );
      if (inspectedOrder?._id === orderId) {
        setInspectedOrder(prev => (prev ? { ...prev, ...(updated || {}), status } : null));
      }
      setMessage('Статус заказа обновлён.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось изменить статус');
    }
  };

  const markOrderPaid = async (orderId) => {
    setError('');
    setMessage('');
    try {
      const { data } = await api().patch(`/api/admin/orders/${orderId}/mark-paid`);
      const updated = data?.data;
      setOrders(current =>
        current.map(order => (order._id === orderId ? { ...order, ...(updated || {}) } : order))
      );
      if (inspectedOrder?._id === orderId) {
        setInspectedOrder(prev => (prev ? { ...prev, ...(updated || {}) } : null));
      }
      setMessage('Оплата заказа подтверждена.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось подтвердить оплату');
    }
  };

  const deleteOrder = async (order) => {
    const shortId = String(order._id || '').slice(-8).toUpperCase();
    if (!window.confirm(`Удалить заказ #${shortId}?`)) return;
    setError('');
    setMessage('');
    try {
      await api().delete(`/api/admin/orders/${order._id}`);
      setOrders(current => current.filter(item => item._id !== order._id));
      setSelectedOrderIds(current => current.filter(id => id !== order._id));
      if (inspectedOrder?._id === order._id) setInspectedOrder(null);
      setMessage(`Заказ #${shortId} удалён.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось удалить заказ');
    }
  };

  const runBulkOrders = async (action, status = null) => {
    if (selectedOrderIds.length === 0) return;
    if (
      action === 'delete' &&
      !window.confirm(`Удалить выбранные заказы (${selectedOrderIds.length} шт.)?`)
    ) {
      return;
    }

    setError('');
    setMessage('');
    try {
      const { data } = await api().post('/api/admin/orders/bulk', {
        ids: selectedOrderIds,
        action,
        status,
      });

      await loadTab('orders');
      if (action === 'delete') {
        setMessage(`Удалено заказов: ${data?.deletedCount ?? selectedOrderIds.length}.`);
      } else if (action === 'mark-paid') {
        setMessage(`Подтверждена оплата для заказов: ${data?.updatedCount ?? selectedOrderIds.length}.`);
      } else {
        setMessage(
          `Статус обновлён (изменено оплаченных заказов: ${data?.modifiedCount ?? 0}).`
        );
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось выполнить массовое действие');
    }
  };

  // Загрузка картинок товара
  const appendImageUrls = useCallback((newUrls) => {
    const cleanNew = (Array.isArray(newUrls) ? newUrls : [])
      .map(u => String(u || '').trim())
      .filter(Boolean);
    if (cleanNew.length === 0) return;

    setForm(prev => {
      const existing = parseImageUrls(prev.images);
      const merged = Array.from(new Set([...existing, ...cleanNew]));
      return { ...prev, images: merged.join('\n') };
    });
  }, []);

  const uploadImageFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(file =>
      file.type.startsWith('image/')
    );
    if (files.length === 0) {
      setImageUploadError('Выберите файл изображения (JPG, PNG, WEBP).');
      return;
    }

    setImageUploadError('');
    setUploadingImages(true);

    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('images', file);
      });

      const { data } = await api().post('/api/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const urls = Array.isArray(data?.urls)
        ? data.urls
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.files)
            ? data.files
            : data?.url
              ? [data.url]
              : [];

      if (urls.length === 0) {
        throw new Error('Сервер не вернул ссылки на загруженные файлы');
      }

      appendImageUrls(urls);
    } catch (err) {
      setImageUploadError(
        err?.response?.data?.message || err?.message || 'Не удалось загрузить картинку'
      );
    } finally {
      setUploadingImages(false);
      setIsDraggingImage(false);
    }
  };

  const removePreviewImage = (indexToRemove) => {
    const nextList = parseImageUrls(form.images).filter((_, idx) => idx !== indexToRemove);
    setForm(prev => ({ ...prev, images: nextList.join('\n') }));
  };

  // Товары
  const startEditProduct = (product) => {
    setEditingProductId(product._id);
    setMessage('');
    setError('');
    setImageUploadError('');
    setForm({
      title: product.title || '',
      category: product.category || 'rings',
      price: product.price ?? '',
      metal: product.metal || '',
      gem: product.gem || '',
      description: product.description || '',
      images: Array.isArray(product.images) ? product.images.join('\n') : '',
    });
  };

  const duplicateProduct = (product) => {
    setEditingProductId(null);
    setError('');
    setImageUploadError('');
    setMessage(
      'Создан черновик на основе товара — измените нужные поля и нажмите «Создать товар».'
    );
    setForm({
      title: `${product.title || ''} (копия)`.trim(),
      category: product.category || 'rings',
      price: product.price ?? '',
      metal: product.metal || '',
      gem: product.gem || '',
      description: product.description || '',
      images: Array.isArray(product.images) ? product.images.join('\n') : '',
    });
  };

  const cancelEditProduct = () => {
    setEditingProductId(null);
    setImageUploadError('');
    setForm(EMPTY_PRODUCT_FORM);
  };

  const submitProduct = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    const images = parseImageUrls(form.images);

    const payload = {
      ...form,
      price: Number(form.price),
      images,
    };

    try {
      if (editingProductId) {
        const { data } = await api().patch(`/api/admin/products/${editingProductId}`, payload);
        const updated = data?.data;
        if (updated) {
          setProducts(current =>
            current.map(item => (item._id === editingProductId ? updated : item))
          );
        }
        setEditingProductId(null);
        setForm(EMPTY_PRODUCT_FORM);
        setMessage('Товар обновлён.');
      } else {
        const { data } = await api().post('/api/admin/products', payload);
        if (data?.data) {
          setProducts(current => [data.data, ...current]);
        } else {
          await loadTab('products');
        }
        setForm(EMPTY_PRODUCT_FORM);
        setMessage('Товар добавлен в каталог.');
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          (editingProductId ? 'Не удалось обновить товар' : 'Не удалось создать товар')
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (product) => {
    if (!window.confirm(`Удалить товар «${product.title}» из каталога?`)) return;
    setError('');
    setMessage('');
    try {
      await api().delete(`/api/admin/products/${product._id}`);
      setProducts(current => current.filter(item => item._id !== product._id));
      setSelectedProductIds(current => current.filter(id => id !== product._id));
      if (editingProductId === product._id) cancelEditProduct();
      setMessage(`Товар «${product.title}» удалён.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось удалить товар');
    }
  };

  const runBulkDeleteProducts = async () => {
    if (selectedProductIds.length === 0) return;
    if (!window.confirm(`Удалить выбранные товары (${selectedProductIds.length} шт.)?`)) return;
    setError('');
    setMessage('');
    try {
      const { data } = await api().post('/api/admin/products/bulk-delete', {
        ids: selectedProductIds,
      });
      const removedSet = new Set(selectedProductIds);
      setProducts(current => current.filter(p => !removedSet.has(p._id)));
      setSelectedProductIds([]);
      setMessage(`Удалено товаров: ${data?.deletedCount ?? removedSet.size}.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось удалить выбранные товары');
    }
  };

  const runBulkUpdateProducts = async () => {
    if (selectedProductIds.length === 0) return;
    setError('');
    setMessage('');
    try {
      const { data } = await api().post('/api/admin/products/bulk-update', {
        ids: selectedProductIds,
        category: bulkProductCategory || undefined,
        pricePercent: bulkPricePercent !== '' ? Number(bulkPricePercent) : undefined,
      });
      await loadTab('products');
      setBulkProductCategory('');
      setBulkPricePercent('');
      setMessage(`Обновлено товаров: ${data?.modifiedCount ?? selectedProductIds.length}.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось обновить выбранные товары');
    }
  };

  // Коллекции
  const startEditCollection = (col) => {
    setEditingCollectionId(col._id);
    setMessage('');
    setError('');
    setCollectionForm({
      title: col.title || '',
      slug: col.slug || '',
      subtitle: col.subtitle || '',
      description: col.description || '',
      coverImage: col.coverImage || '',
      productIds: Array.isArray(col.productIds)
        ? col.productIds.map(p => (typeof p === 'object' ? p._id : p))
        : [],
      isFeatured: Boolean(col.isFeatured),
    });
    setCollectionProductSearch('');
  };

  const cancelEditCollection = () => {
    setEditingCollectionId(null);
    setCollectionForm(EMPTY_COLLECTION_FORM);
  };

const toggleCollectionProduct = (productId) => {
  const normalizedId = String(productId);
  setCollectionForm((prev) => {
    // Если вдруг prev передан как массив ID:
    if (Array.isArray(prev)) {
      const exists = prev.some((id) => String(id) === normalizedId);
      return exists
        ? prev.filter((id) => String(id) !== normalizedId)
        : [...prev, normalizedId];
    }

    // Стандартный случай: prev — объект формы коллекции
    const safePrev = prev && typeof prev === 'object' ? prev : {};
    const currentIds = Array.isArray(safePrev.productIds)
      ? safePrev.productIds.map(String)
      : [];
    const exists = currentIds.includes(normalizedId);

    return {
      ...safePrev,
      productIds: exists
        ? currentIds.filter((id) => id !== normalizedId)
        : [...currentIds, normalizedId],
    };
  });
};

  const collectionProducts = products.filter(product => {
    if (collectionForm.slug.trim().toLowerCase() === 'moving-diamond' && !product.isDancing) return false;
    const query = collectionProductSearch.trim().toLowerCase();
    return (
      !query ||
      [product.title, product.category, product.collectionName]
        .filter(Boolean)
        .some(value => value.toLowerCase().includes(query))
    );
  });

  const submitCollection = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      if (editingCollectionId) {
        const { data } = await api().patch(
          `/api/admin/collections/${editingCollectionId}`,
          collectionForm
        );
        if (data?.data) {
          setCollections(prev => prev.map(c => (c._id === editingCollectionId ? data.data : c)));
          setCollectionCount(count => Math.max(count, collections.length));
        } else {
          await loadTab('collections');
        }
        setEditingCollectionId(null);
        setCollectionForm(EMPTY_COLLECTION_FORM);
        setCollectionProductSearch('');
        setMessage('Коллекция обновлена.');
      } else {
        const { data } = await api().post('/api/admin/collections', collectionForm);
        if (data?.data) {
          setCollections(prev => [data.data, ...prev]);
          setCollectionCount(count => count + 1);
        } else {
          await loadTab('collections');
        }
        setCollectionForm(EMPTY_COLLECTION_FORM);
        setCollectionProductSearch('');
        setMessage('Коллекция создана.');
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось сохранить коллекцию');
    } finally {
      setSaving(false);
    }
  };

  const deleteCollection = async (col) => {
    if (!window.confirm(`Удалить коллекцию «${col.title}»?`)) return;
    setError('');
    setMessage('');
    try {
      await api().delete(`/api/admin/collections/${col._id}`);
      await loadTab('collections');
      if (editingCollectionId === col._id) cancelEditCollection();
      setMessage(`Коллекция «${col.title}» удалена.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось удалить коллекцию');
    }
  };

  // Клиенты
  const updateCustomer = async (customerId, update) => {
    setError('');
    setMessage('');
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
    setMessage('');
    try {
      await api().delete(`/api/admin/customers/${customer._id}`);
      setCustomers(current => current.filter(entry => entry._id !== customer._id));
      setMessage(`Аккаунт ${customer.email} удалён.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось удалить аккаунт');
    }
  };

  // Почта
  const saveMailSettings = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api().put('/api/admin/mail-settings', {
        host: mailForm.host,
        port: Number(mailForm.port) || 587,
        secure: mailForm.secure,
        user: mailForm.user,
        pass: mailForm.pass,
        from: mailForm.from,
      });
      const s = data?.data || {};
      setMailForm(prev => ({
        ...prev,
        host: s.host ?? prev.host,
        port: s.port ?? prev.port,
        secure: Boolean(s.secure),
        user: s.user ?? prev.user,
        pass: '',
        from: s.from ?? prev.from,
        hasPassword: Boolean(s.hasPassword),
      }));
      setMessage('Настройки SMTP сохранены.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Не удалось сохранить настройки почты');
    } finally {
      setSaving(false);
    }
  };

  // Фильтрованные списки
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter(order => {
      const matchesStatus = orderStatusFilter === 'all' || order.status === orderStatusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      const idMatch = String(order._id || '').toLowerCase().includes(q);
      const emailMatch = String(order.customerEmail || '').toLowerCase().includes(q);
      return idMatch || emailMatch;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter(product => {
      const matchesCat =
        productCategoryFilter === 'all' || product.category === productCategoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        String(product.title || '').toLowerCase().includes(q) ||
        String(product.metal || '').toLowerCase().includes(q) ||
        String(product.gem || '').toLowerCase().includes(q)
      );
    });
  }, [products, productSearch, productCategoryFilter]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return customers.filter(c => {
      if (customerFilter === 'admin' && c.role !== 'admin') return false;
      if (customerFilter === 'blocked' && !c.isBlocked) return false;
      if (customerFilter === 'active' && c.isBlocked) return false;
      if (!q) return true;
      return (
        String(c.email || '').toLowerCase().includes(q) ||
        String(c.name || '').toLowerCase().includes(q) ||
        String(c.phone || '').toLowerCase().includes(q)
      );
    });
  }, [customers, customerSearch, customerFilter]);

  const paidRevenue = useMemo(
    () =>
      orders
        .filter(o => o.paymentStatus === 'paid')
        .reduce((sum, o) => sum + (Number(o.price) || 0), 0),
    [orders]
  );

  const previewUrls = useMemo(() => parseImageUrls(form.images), [form.images]);

  const allFilteredOrdersSelected =
    filteredOrders.length > 0 && filteredOrders.every(o => selectedOrderIds.includes(o._id));

  const toggleAllFilteredOrders = () => {
    if (allFilteredOrdersSelected) {
      const filteredSet = new Set(filteredOrders.map(o => o._id));
      setSelectedOrderIds(prev => prev.filter(id => !filteredSet.has(id)));
    } else {
      setSelectedOrderIds(prev =>
        Array.from(new Set([...prev, ...filteredOrders.map(o => o._id)]))
      );
    }
  };

  const allFilteredProductsSelected =
    filteredProducts.length > 0 && filteredProducts.every(p => selectedProductIds.includes(p._id));

  const toggleAllFilteredProducts = () => {
    if (allFilteredProductsSelected) {
      const filteredSet = new Set(filteredProducts.map(p => p._id));
      setSelectedProductIds(prev => prev.filter(id => !filteredSet.has(id)));
    } else {
      setSelectedProductIds(prev =>
        Array.from(new Set([...prev, ...filteredProducts.map(p => p._id)]))
      );
    }
  };

  const tabs = [
    ['orders', `Заказы (${orders.length})`],
    ['products', `Товары (${products.length})`],
    ['collections', `Коллекции (${collectionCount})`],
    ['customers', `Клиенты (${customers.length})`],
    ['mail', 'Почта'],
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
          marginBottom: 28,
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

      {/* KPI-сводка */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 16,
          marginBottom: 32,
        }}
      >
        <div style={{ ...panelStyle, padding: 20 }}>
          <div style={{ fontSize: 11, color: '#999', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Оплаченная выручка
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, marginTop: 8 }}>
            {paidRevenue.toLocaleString('ru-RU')} ₽
          </div>
        </div>
        <div style={{ ...panelStyle, padding: 20 }}>
          <div style={{ fontSize: 11, color: '#999', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Всего заказов
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, marginTop: 8 }}>{orders.length}</div>
        </div>
        <div style={{ ...panelStyle, padding: 20 }}>
          <div style={{ fontSize: 11, color: '#999', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Клиентов в базе
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, marginTop: 8 }}>{customers.length}</div>
        </div>
        <div style={{ ...panelStyle, padding: 20 }}>
          <div style={{ fontSize: 11, color: '#999', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Товаров в каталоге
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, marginTop: 8 }}>{products.length}</div>
        </div>
      </div>

      <div
        role="tablist"
        style={{
          display: 'flex',
          gap: 24,
          borderBottom: '1px solid #EAEAEA',
          marginBottom: 32,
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
              fontSize: '12px',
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

      {/* ЗАКАЗЫ */}
      {tab === 'orders' && (
        <section style={panelStyle}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
            <input
              type="search"
              value={orderSearch}
              onChange={e => setOrderSearch(e.target.value)}
              placeholder="Поиск по номеру заказа или email…"
              style={{ ...inputStyle, maxWidth: 320 }}
            />
            <select
              value={orderStatusFilter}
              onChange={e => setOrderStatusFilter(e.target.value)}
              style={{ ...inputStyle, width: 'auto', minWidth: 200 }}
            >
              <option value="all">Все статусы</option>
              {ORDER_STATUSES.map(status => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {selectedOrderIds.length > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
                padding: '12px 16px',
                marginBottom: 20,
                background: '#FAF8F5',
                border: '1px solid #D1C7B7',
              }}
            >
              <strong style={{ fontSize: 13 }}>Выбрано: {selectedOrderIds.length}</strong>
              <button
                type="button"
                onClick={() => runBulkOrders('mark-paid')}
                style={{ ...btnStyle, background: '#E8F5E9', borderColor: '#A5D6A7', color: '#2E7D32' }}
              >
                Подтвердить оплату
              </button>
              <select
                value={bulkOrderStatus}
                onChange={e => setBulkOrderStatus(e.target.value)}
                style={{ ...inputStyle, width: 'auto', padding: '8px 10px' }}
              >
                {ORDER_STATUSES.map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => runBulkOrders('status', bulkOrderStatus)}
                style={{ ...btnStyle, background: '#FFF' }}
              >
                Применить статус
              </button>
              <button
                type="button"
                onClick={() => runBulkOrders('delete')}
                style={{ ...btnStyle, background: '#FFF', borderColor: '#FFEBEE', color: '#D32F2F' }}
              >
                Удалить выбранные
              </button>
            </div>
          )}

          {loading ? (
            <p style={{ color: '#999' }}>Загрузка…</p>
          ) : filteredOrders.length === 0 ? (
            <p style={{ color: '#999' }}>Заказов не найдено.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  minWidth: 880,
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
                    <th style={{ padding: '14px 10px', width: 36 }}>
                      <input
                        type="checkbox"
                        checked={allFilteredOrdersSelected}
                        onChange={toggleAllFilteredOrders}
                        aria-label="Выбрать все заказы"
                      />
                    </th>
                    {['Заказ / покупатель', 'Украшение', 'Дата', 'Сумма', 'Статус', 'Действия'].map(
                      label => (
                        <th key={label} style={{ padding: '14px 10px', fontWeight: 'bold' }}>
                          {label}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(order => {
                    const isPaid = order.paymentStatus === 'paid';
                    const checked = selectedOrderIds.includes(order._id);
                    return (
                      <tr
                        key={order._id}
                        style={{
                          borderBottom: '1px solid #F5F5F5',
                          background: checked ? '#FAF8F5' : 'transparent',
                        }}
                      >
                        <td style={{ padding: '18px 10px' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedOrderIds(prev =>
                                prev.includes(order._id)
                                  ? prev.filter(id => id !== order._id)
                                  : [...prev, order._id]
                              )
                            }
                            aria-label={`Выбрать заказ ${order._id}`}
                          />
                        </td>
                        <td style={{ padding: '18px 10px' }}>
                          <button
                            type="button"
                            onClick={() => setInspectedOrder(order)}
                            style={{
                              background: 'none',
                              border: 0,
                              padding: 0,
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              textDecoration: 'underline',
                              marginBottom: 4,
                            }}
                          >
                            #{String(order._id || '').slice(-8).toUpperCase()}
                          </button>
                          <div>
                            <small style={{ color: '#999' }}>{order.customerEmail || 'Гость'}</small>
                          </div>
                        </td>
                        <td style={{ padding: '18px 10px', color: '#666', maxWidth: 240 }}>
                          {order.items?.length
                            ? order.items
                                .map(
                                  item =>
                                    `${item.title}${item.quantity > 1 ? ` × ${item.quantity}` : ''}`
                                )
                                .join(', ')
                            : `${order.metal || ''} · ${order.gem || ''}`}
                        </td>
                        <td style={{ padding: '18px 10px', color: '#999' }}>
                          {order.createdAt ? new Date(order.createdAt).toLocaleString('ru-RU') : '—'}
                        </td>
                        <td style={{ padding: '18px 10px', fontWeight: 'bold' }}>
                          <div>{Number(order.price).toLocaleString('ru-RU')} ₽</div>
                          <small style={{ color: isPaid ? '#388E3C' : '#999' }}>
                            {isPaid ? 'Оплачен' : 'Не оплачен'}
                          </small>
                        </td>
                        <td style={{ padding: '18px 10px' }}>
                          <select
                            aria-label={`Статус заказа ${order._id}`}
                            value={
                              ORDER_STATUSES.includes(order.status)
                                ? order.status
                                : ORDER_STATUSES[0]
                            }
                            onChange={event => updateStatus(order._id, event.target.value)}
                            style={{ ...inputStyle, width: 'auto', minWidth: 165, padding: '8px 10px' }}
                          >
                            {ORDER_STATUSES.map(status => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td style={{ padding: '18px 10px' }}>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => setInspectedOrder(order)}
                              style={{ ...btnStyle, background: '#FFF' }}
                            >
                              Детали
                            </button>
                            {!isPaid && (
                              <button
                                type="button"
                                onClick={() => markOrderPaid(order._id)}
                                style={{
                                  ...btnStyle,
                                  background: '#E8F5E9',
                                  borderColor: '#A5D6A7',
                                  color: '#2E7D32',
                                }}
                              >
                                Оплачен
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteOrder(order)}
                              style={{
                                ...btnStyle,
                                background: '#FFF',
                                borderColor: '#FFEBEE',
                                color: '#D32F2F',
                              }}
                            >
                              Удалить
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* КЛИЕНТЫ */}
      {tab === 'customers' && (
        <section style={panelStyle}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
            <input
              type="search"
              value={customerSearch}
              onChange={e => setCustomerSearch(e.target.value)}
              placeholder="Поиск по email, имени или телефону…"
              style={{ ...inputStyle, maxWidth: 320 }}
            />
            <select
              value={customerFilter}
              onChange={e => setCustomerFilter(e.target.value)}
              style={{ ...inputStyle, width: 'auto', minWidth: 180 }}
            >
              <option value="all">Все аккаунты</option>
              <option value="active">Активные</option>
              <option value="blocked">Заблокированные</option>
              <option value="admin">Администраторы</option>
            </select>
          </div>

          {loading ? (
            <p style={{ color: '#999' }}>Загрузка…</p>
          ) : filteredCustomers.length === 0 ? (
            <p style={{ color: '#999' }}>Пользователей не найдено.</p>
          ) : (
            <div style={{ display: 'grid', gap: 15 }}>
              {filteredCustomers.map(customer => (
                <div
                  key={customer._id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(200px, 1fr) auto auto auto',
                    alignItems: 'center',
                    gap: 15,
                    padding: '20px',
                    background: '#FAFAFA',
                    border: '1px solid #EAEAEA',
                  }}
                >
                  <div>
                    <strong>{customer.email}</strong>
                    {customer.name && (
                      <span style={{ marginLeft: 8, color: '#666' }}>({customer.name})</span>
                    )}
                    <div style={{ color: '#999', fontSize: 12, marginTop: 5 }}>
                      {customer.createdAt
                        ? new Date(customer.createdAt).toLocaleDateString('ru-RU')
                        : ''}{' '}
                      ·{' '}
                      <span style={{ color: customer.isBlocked ? '#D32F2F' : '#388E3C' }}>
                        {customer.isBlocked ? 'Заблокирован' : 'Активен'}
                      </span>
                      {customer.phone ? ` · ${customer.phone}` : ''}
                    </div>
                    {customer.address && (
                      <div style={{ color: '#777', fontSize: 12, marginTop: 4 }}>
                        Адрес: {customer.address}
                      </div>
                    )}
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
{/* ТОВАРЫ */}
      {tab === 'products' && (
        <section style={{ ...panelStyle, maxWidth: 960 }}>
          <div
            style={{
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
              alignItems: 'center',
              marginBottom: 20,
            }}
          >
            <input
              type="search"
              value={productSearch}
              onChange={e => setProductSearch(e.target.value)}
              placeholder="Поиск по названию, металлу или камню…"
              style={{ ...inputStyle, maxWidth: 320 }}
            />
            <select
              value={productCategoryFilter}
              onChange={e => setProductCategoryFilter(e.target.value)}
              style={{ ...inputStyle, width: 'auto', minWidth: 190 }}
            >
              <option value="all">Все категории</option>
              {CATEGORIES.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {filteredProducts.length > 0 && (
              <label
                style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#666' }}
              >
                <input
                  type="checkbox"
                  checked={allFilteredProductsSelected}
                  onChange={toggleAllFilteredProducts}
                />
                Выбрать все ({filteredProducts.length})
              </label>
            )}
          </div>

          {selectedProductIds.length > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
                padding: '12px 16px',
                marginBottom: 20,
                background: '#FAF8F5',
                border: '1px solid #D1C7B7',
              }}
            >
              <strong style={{ fontSize: 13 }}>Выбрано: {selectedProductIds.length}</strong>

              <select
                value={bulkProductCategory}
                onChange={e => setBulkProductCategory(e.target.value)}
                style={{ ...inputStyle, width: 'auto', padding: '8px 10px' }}
              >
                <option value="">Категория (без изменений)</option>
                {CATEGORIES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <input
                type="number"
                step="1"
                value={bulkPricePercent}
                onChange={e => setBulkPricePercent(e.target.value)}
                placeholder="Цена, % (напр. 10 или -15)"
                style={{ ...inputStyle, width: 195, padding: '8px 10px' }}
              />

              <button
                type="button"
                onClick={runBulkUpdateProducts}
                style={{ ...btnStyle, background: '#FFF' }}
              >
                Применить к выбранным
              </button>

              <button
                type="button"
                onClick={runBulkDeleteProducts}
                style={{ ...btnStyle, background: '#FFF', borderColor: '#FFEBEE', color: '#D32F2F' }}
              >
                Удалить выбранные
              </button>
            </div>
          )}

          <div style={{ display: 'grid', gap: 10, marginBottom: 40 }}>
            {filteredProducts.map(product => {
              const checked = selectedProductIds.includes(product._id);
              const thumbSrc = resolveImageUrl(product.images?.[0] || '');
              return (
                <div
                  key={product._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 16,
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    padding: '15px',
                    background: editingProductId === product._id || checked ? '#FAF8F5' : '#FAFAFA',
                    border:
                      editingProductId === product._id ? '1px solid #333' : '1px solid #EAEAEA',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedProductIds(prev =>
                          prev.includes(product._id)
                            ? prev.filter(id => id !== product._id)
                            : [...prev, product._id]
                        )
                      }
                      aria-label={`Выбрать товар ${product.title}`}
                    />
                    {thumbSrc ? (
                      <img
                        src={thumbSrc}
                        alt=""
                        style={{ width: 52, height: 52, objectFit: 'cover' }}
                      />
                    ) : (
                      <span
                        style={{ width: 52, height: 52, background: '#EAEAEA', display: 'inline-block' }}
                      />
                    )}
                    <div>
                      <strong style={{ fontSize: 14, fontWeight: 500 }}>{product.title}</strong>
                      <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                        {product.category} · {product.metal} · {product.gem} ·{' '}
                        {product.images?.length || 0} фото
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span
                      style={{ fontWeight: 'bold', fontSize: 14, whiteSpace: 'nowrap', marginRight: 6 }}
                    >
                      {Number(product.price).toLocaleString('ru-RU')} ₽
                    </span>
                    <button
                      type="button"
                      onClick={() => startEditProduct(product)}
                      style={{ ...btnStyle, background: '#FFF' }}
                    >
                      Изменить
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateProduct(product)}
                      style={{ ...btnStyle, background: '#FFF' }}
                    >
                      Дублировать
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(product)}
                      style={{
                        ...btnStyle,
                        background: '#FFF',
                        borderColor: '#FFEBEE',
                        color: '#D32F2F',
                      }}
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              );
            })}
            {!loading && filteredProducts.length === 0 && (
              <p style={{ color: '#999' }}>Товаров не найдено.</p>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <h2 style={{ fontSize: 20, fontWeight: 300, margin: 0 }}>
              {editingProductId ? 'Редактирование товара' : 'Добавить товар'}
            </h2>
            {editingProductId && (
              <button type="button" onClick={cancelEditProduct} style={btnStyle}>
                Отменить редактирование
              </button>
            )}
          </div>
          <p style={{ color: '#999', fontSize: 13, marginTop: 8, marginBottom: 24 }}>
            Выберите файлы через проводник или перетащите мышью — при необходимости ссылки можно
            отредактировать ниже.
          </p>

          <form
            onSubmit={submitProduct}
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

            <div style={{ gridColumn: '1 / -1' }}>
              <div
                style={{
                  color: '#777',
                  fontSize: 12,
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: 10,
                }}
              >
                Изображения товара
              </div>

              <label
                onDragOver={e => {
                  e.preventDefault();
                  if (!isDraggingImage) setIsDraggingImage(true);
                }}
                onDragLeave={e => {
                  e.preventDefault();
                  setIsDraggingImage(false);
                }}
                onDrop={e => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDraggingImage(false);
                  if (!uploadingImages) {
                    uploadImageFiles(e.dataTransfer?.files);
                  }
                }}
                style={{
                  display: 'block',
                  padding: '22px 16px',
                  textAlign: 'center',
                  cursor: uploadingImages ? 'wait' : 'pointer',
                  border: isDraggingImage ? '1.5px dashed #333' : '1px dashed #D1C7B7',
                  background: isDraggingImage ? '#F1EFEA' : '#FAF8F5',
                  transition: '0.2s',
                }}
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingImages}
                  onChange={e => {
                    uploadImageFiles(e.target.files);
                    e.target.value = '';
                  }}
                  style={{ display: 'none' }}
                />
                <div style={{ fontSize: 13, fontWeight: 600, color: '#333', marginBottom: 4 }}>
                  {uploadingImages
                    ? 'Загружаем изображения…'
                    : isDraggingImage
                      ? 'Отпустите картинку, чтобы загрузить'
                      : 'Перетащите картинку сюда или нажмите, чтобы выбрать из проводника'}
                </div>
                <div style={{ fontSize: 12, color: '#999' }}>
                  JPG, PNG, WEBP — можно выбрать один или несколько файлов
                </div>
              </label>

              {imageUploadError && (
                <div style={{ color: '#D32F2F', fontSize: 12, marginTop: 8 }}>
                  {imageUploadError}
                </div>
              )}

              <textarea
                rows="3"
                value={form.images}
                onChange={event => setForm({ ...form, images: event.target.value })}
                placeholder="Ссылки на фото появятся после загрузки (по одной в строке или через запятую)"
                style={{ ...inputStyle, resize: 'vertical', marginTop: 10, fontSize: 12 }}
              />
            </div>
            {previewUrls.length > 0 && (
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {previewUrls.map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    style={{
                      position: 'relative',
                      width: 78,
                      height: 78,
                      border: index === 0 ? '2px solid #333' : '1px solid #EAEAEA',
                      background: '#FAFAFA',
                    }}
                  >
                    <img
                      src={resolveImageUrl(url)}
                      alt={`Превью ${index + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      onClick={() => removePreviewImage(index)}
                      title="Убрать изображение"
                      style={{
                        position: 'absolute',
                        top: 2,
                        right: 2,
                        width: 20,
                        height: 20,
                        border: '1px solid #DDD',
                        background: 'rgba(255,255,255,0.92)',
                        color: '#D32F2F',
                        fontSize: 11,
                        lineHeight: 1,
                        cursor: 'pointer',
                      }}
                    >
                      ✕
                    </button>
                    {index === 0 && (
                      <span
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          background: 'rgba(0,0,0,0.65)',
                          color: '#FFF',
                          fontSize: 9,
                          textAlign: 'center',
                          padding: '2px 0',
                        }}
                      >
                        ГЛАВНОЕ
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <button
              disabled={saving || uploadingImages}
              type="submit"
              style={{
                ...btnStyle,
                gridColumn: '1 / -1',
                padding: 16,
                background: saving || uploadingImages ? '#E5DED5' : '#333',
                color: saving || uploadingImages ? '#999' : '#FFF',
                border: 'none',
                cursor: saving || uploadingImages ? 'wait' : 'pointer',
              }}
            >
              {saving
                ? 'Сохраняем…'
                : editingProductId
                  ? 'Сохранить изменения товара'
                  : 'Создать товар'}
            </button>
          </form>
        </section>
      )}
      {/* КОЛЛЕКЦИИ */}
      {tab === 'collections' && (
        <section style={{ ...panelStyle, maxWidth: 960 }}>
          <div style={{ display: 'grid', gap: 12, marginBottom: 40 }}>
            {collections.map(col => (
              <div
                key={col._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 16,
                  flexWrap: 'wrap',
                  padding: 16,
                  background: editingCollectionId === col._id ? '#FAF8F5' : '#FAFAFA',
                  border: editingCollectionId === col._id ? '1px solid #333' : '1px solid #EAEAEA',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  {col.coverImage ? (
                    <img
                      src={resolveImageUrl(col.coverImage)}
                      alt={col.title}
                      style={{ width: 56, height: 56, objectFit: 'cover' }}
                    />
                  ) : (
                    <span
                      style={{ width: 56, height: 56, background: '#EAEAEA', display: 'inline-block' }}
                    />
                  )}
                  <div>
                    <strong>{col.title}</strong>
                    {col.isFeatured && (
                      <span style={{ marginLeft: 8, fontSize: 11, color: '#388E3C' }}>
                        ★ На витрине
                      </span>
                    )}
                    <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                      slug: {col.slug} · товаров:{' '}
                      {Array.isArray(col.productIds) ? col.productIds.length : 0}
                    </div>
                    {col.subtitle && (
                      <div style={{ color: '#666', fontSize: 12, marginTop: 2 }}>{col.subtitle}</div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => startEditCollection(col)}
                    style={{ ...btnStyle, background: '#FFF' }}
                  >
                    Изменить
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCollection(col)}
                    style={{
                      ...btnStyle,
                      background: '#FFF',
                      borderColor: '#FFEBEE',
                      color: '#D32F2F',
                    }}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            ))}
            {!loading && collections.length === 0 && (
              <p style={{ color: '#999' }}>Коллекций пока нет.</p>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 20,
            }}
          >
            <h2 style={{ fontSize: 20, fontWeight: 300, margin: 0 }}>
              {editingCollectionId ? 'Редактирование коллекции' : 'Новая коллекция'}
            </h2>
            {editingCollectionId && (
              <button type="button" onClick={cancelEditCollection} style={btnStyle}>
                Отмена
              </button>
            )}
          </div>

          <form onSubmit={submitCollection} style={{ display: 'grid', gap: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <label
                style={{ fontSize: 12, color: '#777', textTransform: 'uppercase', letterSpacing: '1px' }}
              >
                Название
                <input
                  required
                  value={collectionForm.title}
                  onChange={e => setCollectionForm({ ...collectionForm, title: e.target.value })}
                  style={{ ...inputStyle, marginTop: 8 }}
                />
              </label>
              <label
                style={{ fontSize: 12, color: '#777', textTransform: 'uppercase', letterSpacing: '1px' }}
              >
                Slug (необязательно)
                <input
                  value={collectionForm.slug}
                  onChange={e => setCollectionForm({ ...collectionForm, slug: e.target.value })}
                  placeholder="north-star"
                  style={{ ...inputStyle, marginTop: 8 }}
                />
              </label>
            </div>

            <label
              style={{ fontSize: 12, color: '#777', textTransform: 'uppercase', letterSpacing: '1px' }}
            >
              Подзаголовок
              <input
                value={collectionForm.subtitle}
                onChange={e => setCollectionForm({ ...collectionForm, subtitle: e.target.value })}
                style={{ ...inputStyle, marginTop: 8 }}
              />
            </label>

            <label
              style={{ fontSize: 12, color: '#777', textTransform: 'uppercase', letterSpacing: '1px' }}
            >
              Обложка (HTTPS-ссылка)
              <input
                value={collectionForm.coverImage}
                onChange={e => setCollectionForm({ ...collectionForm, coverImage: e.target.value })}
                placeholder="https://…"
                style={{ ...inputStyle, marginTop: 8 }}
              />
            </label>

            <label
              style={{ fontSize: 12, color: '#777', textTransform: 'uppercase', letterSpacing: '1px' }}
            >
              Описание
              <textarea
                rows="3"
                value={collectionForm.description}
                onChange={e => setCollectionForm({ ...collectionForm, description: e.target.value })}
                style={{ ...inputStyle, resize: 'vertical', marginTop: 8 }}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
              <input
                type="checkbox"
                checked={collectionForm.isFeatured}
                onChange={e =>
                  setCollectionForm({ ...collectionForm, isFeatured: e.target.checked })
                }
              />
              Выделенная коллекция (на витрине)
            </label>

            <div>
              <div
                style={{
                  fontSize: 12,
                  color: '#777',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: 10,
                }}
              >
                Товары в коллекции ({collectionForm.productIds.length})
              </div>
              <input
                type="search"
                value={collectionProductSearch}
                onChange={event => setCollectionProductSearch(event.target.value)}
                placeholder="Поиск по названию, категории или коллекции"
                aria-label="Поиск товаров для коллекции"
                style={{ ...inputStyle, marginBottom: 10 }}
              />
              {collectionForm.slug.trim().toLowerCase() === 'moving-diamond' && (
                <p style={{ margin: '0 0 10px', fontSize: 12, color: '#666' }}>
                  Отображаются только товары с флагом isDancing.
                </p>
              )}
              <div
                style={{
                  display: 'grid',
                  gap: 8,
                  maxHeight: 220,
                  overflowY: 'auto',
                  padding: 12,
                  background: '#FAFAFA',
                  border: '1px solid #EAEAEA',
                }}
              >
                {collectionProducts.map(prod => (
                  <label
                    key={prod._id}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}
                  >
                   <input
  type="checkbox"
  checked={
    Array.isArray(collectionForm.productIds) &&
    collectionForm.productIds.some(id => String(id) === String(prod._id))
  }
  onChange={() => toggleCollectionProduct(prod._id)}
/>
                    <span>
                      {prod.title}
                      {prod.isDancing && <small style={{ marginLeft: 6, color: '#777' }}>· dancing</small>}
                    </span>
                    <small style={{ color: '#999' }}>
                      ({Number(prod.price || 0).toLocaleString('ru-RU')} ₽)
                    </small>
                  </label>
                ))}
                {collectionProducts.length === 0 && (
                  <span style={{ color: '#777', fontSize: 13 }}>Подходящие товары не найдены.</span>
                )}
              </div>
            </div>

            <button
              disabled={saving}
              type="submit"
              style={{
                ...btnStyle,
                padding: 15,
                background: saving ? '#E5DED5' : '#333',
                color: saving ? '#999' : '#FFF',
                border: 'none',
              }}
            >
              {saving
                ? 'Сохраняем…'
                : editingCollectionId
                  ? 'Сохранить коллекцию'
                  : 'Создать коллекцию'}
            </button>
          </form>
        </section>
      )}

      {/* ПОЧТА (SMTP) */}
      {tab === 'mail' && (
        <section style={{ ...panelStyle, maxWidth: 680 }}>
          <h2 style={{ fontSize: 20, fontWeight: 300, marginTop: 0, marginBottom: 16 }}>
            Настройки отправки чеков (SMTP)
          </h2>
          <form onSubmit={saveMailSettings} style={{ display: 'grid', gap: 16 }}>
            <label
              style={{ fontSize: 12, color: '#777', textTransform: 'uppercase', letterSpacing: '1px' }}
            >
              SMTP Host
              <input
                value={mailForm.host}
                onChange={e => setMailForm({ ...mailForm, host: e.target.value })}
                placeholder="smtp.example.com"
                style={{ ...inputStyle, marginTop: 8 }}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <label
                style={{ fontSize: 12, color: '#777', textTransform: 'uppercase', letterSpacing: '1px' }}
              >
                Порт
                <input
                  type="number"
                  value={mailForm.port}
                  onChange={e => setMailForm({ ...mailForm, port: e.target.value })}
                  style={{ ...inputStyle, marginTop: 8 }}
                />
              </label>

              <label
                style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 24, fontSize: 13 }}
              >
                <input
                  type="checkbox"
                  checked={mailForm.secure}
                  onChange={e => setMailForm({ ...mailForm, secure: e.target.checked })}
                />
                SSL/TLS (secure)
              </label>
            </div>

            <label
              style={{ fontSize: 12, color: '#777', textTransform: 'uppercase', letterSpacing: '1px' }}
            >
              Пользователь (SMTP User)
              <input
                value={mailForm.user}
                onChange={e => setMailForm({ ...mailForm, user: e.target.value })}
                style={{ ...inputStyle, marginTop: 8 }}
              />
            </label>

            <label
              style={{ fontSize: 12, color: '#777', textTransform: 'uppercase', letterSpacing: '1px' }}
            >
              Пароль приложения{' '}
              {mailForm.hasPassword ? '(задан — оставьте пустым, чтобы не менять)' : ''}
              <input
                type="password"
                value={mailForm.pass}
                onChange={e => setMailForm({ ...mailForm, pass: e.target.value })}
                placeholder={mailForm.hasPassword ? '••••••••' : 'Введите пароль'}
                style={{ ...inputStyle, marginTop: 8 }}
              />
            </label>

            <label
              style={{ fontSize: 12, color: '#777', textTransform: 'uppercase', letterSpacing: '1px' }}
            >
              Отправитель (From)
              <input
                value={mailForm.from}
                onChange={e => setMailForm({ ...mailForm, from: e.target.value })}
                placeholder="Adamas <noreply@example.com>"
                style={{ ...inputStyle, marginTop: 8 }}
              />
            </label>

            <button
              disabled={saving}
              type="submit"
              style={{
                ...btnStyle,
                padding: 15,
                background: saving ? '#E5DED5' : '#333',
                color: saving ? '#999' : '#FFF',
                border: 'none',
              }}
            >
              {saving ? 'Сохраняем…' : 'Сохранить настройки почты'}
            </button>
          </form>
        </section>
      )}

      {/* МОДАЛЬНОЕ ОКНО ДЕТАЛЕЙ ЗАКАЗА */}
      {inspectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setInspectedOrder(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            zIndex: 1000,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              ...panelStyle,
              width: '100%',
              maxWidth: 680,
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'start',
                gap: 16,
                borderBottom: '1px solid #EAEAEA',
                paddingBottom: 16,
                marginBottom: 20,
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: '#999', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Карточка заказа
                </div>
                <h2 style={{ margin: '6px 0 0', fontWeight: 400 }}>
                  Заказ #{String(inspectedOrder._id || '').slice(-8).toUpperCase()}
                </h2>
              </div>
              <button type="button" onClick={() => setInspectedOrder(null)} style={btnStyle}>
                Закрыть ✕
              </button>
            </div>

            <div style={{ display: 'grid', gap: 10, fontSize: 14, marginBottom: 24 }}>
              <div>
                <strong>Покупатель:</strong>{' '}
                {inspectedOrder.userId?.name ? `${inspectedOrder.userId.name} · ` : ''}
                {inspectedOrder.customerEmail || 'Гость'}
              </div>
              {inspectedOrder.userId?.phone && (
                <div>
                  <strong>Телефон:</strong> {inspectedOrder.userId.phone}
                </div>
              )}
              {inspectedOrder.userId?.address && (
                <div>
                  <strong>Адрес доставки:</strong> {inspectedOrder.userId.address}
                </div>
              )}
              <div>
                <strong>Дата оформления:</strong>{' '}
                {inspectedOrder.createdAt
                  ? new Date(inspectedOrder.createdAt).toLocaleString('ru-RU')
                  : '—'}
              </div>
              <div>
                <strong>Оплата:</strong>{' '}
                {inspectedOrder.paymentStatus === 'paid' ? 'Оплачен' : 'Ожидает оплаты'}
                {inspectedOrder.paymentReference ? ` (${inspectedOrder.paymentReference})` : ''}
              </div>
              <div>
                <strong>Статус доставки:</strong> {inspectedOrder.status}
              </div>
            </div>

            <h3 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '1px', color: '#777' }}>
              Состав заказа
            </h3>
            <div style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
              {Array.isArray(inspectedOrder.items) && inspectedOrder.items.length > 0 ? (
                inspectedOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                      background: '#FAFAFA',
                      border: '1px solid #EAEAEA',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {item.image && (
                        <img
                          src={resolveImageUrl(item.image)}
                          alt={item.title}
                          style={{ width: 48, height: 48, objectFit: 'cover' }}
                        />
                      )}
                      <div>
                        <div style={{ fontWeight: 500 }}>{item.title}</div>
                        <small style={{ color: '#777' }}>
                          {[
                            item.metal,
                            item.gem,
                            item.size ? `Размер ${item.size}` : null,
                            `${item.quantity || 1} шт.`,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </small>
                      </div>
                    </div>
                    <strong>
                      {((Number(item.price) || 0) * (Number(item.quantity) || 1)).toLocaleString(
                        'ru-RU'
                      )}{' '}
                      ₽
                    </strong>
                  </div>
                ))
              ) : (
                <div style={{ padding: 12, background: '#FAFAFA', border: '1px solid #EAEAEA' }}>
                  {[inspectedOrder.metal, inspectedOrder.gem].filter(Boolean).join(' · ') ||
                    'Индивидуальное изделие'}
                </div>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                borderTop: '1px solid #EAEAEA',
                paddingTop: 16,
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 600 }}>
                Итого: {Number(inspectedOrder.price || 0).toLocaleString('ru-RU')} ₽
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {inspectedOrder.paymentStatus !== 'paid' && (
                  <button
                    type="button"
                    onClick={() => markOrderPaid(inspectedOrder._id)}
                    style={{
                      ...btnStyle,
                      background: '#E8F5E9',
                      borderColor: '#A5D6A7',
                      color: '#2E7D32',
                    }}
                  >
                    Подтвердить оплату
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteOrder(inspectedOrder)}
                  style={{ ...btnStyle, background: '#FFF', borderColor: '#FFEBEE', color: '#D32F2F' }}
                >
                  Удалить заказ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}