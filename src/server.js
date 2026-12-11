import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose'; // <-- Подключаем Mongoose через import
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Order from './models/Order.js';
import Product from './models/Product.js';

import collectionRoutes from './routes/collectionRoutes.js';

import { getPreciousMetalRates } from './services/cbrService.js';
import pricingRoutes from './routes/pricingRoutes.js';

import productRoutes from './routes/productRoutes.js'; // <-- Добавь импорт вверху
import authRoutes from './routes/authRoutes.js'; // В самом верху с остальными импортами
import adminRoutes from './routes/adminRoutes.js';
import { requireAuth } from './middleware/auth.js';
import User from './models/User.js';
import { sendOrderReceipt } from './services/emailService.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

const app = express();
const PORT = process.env.PORT || 5000;

const uploadDir = path.resolve('uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const uploadStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext || '.jpg'}`;
    cb(null, safeName);
  },
});

const uploadProductImagesMiddleware = multer({
  storage: uploadStorage,
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Разрешены только файлы изображений'), false);
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 },
}).array('images', 8);

function luhnCheck(value) {
  let sum = 0;
  let doubleDigit = false;
  for (let index = value.length - 1; index >= 0; index -= 1) {
    let digit = Number(value[index]);
    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0;
}

app.use(cors({
  origin: process.env.CLIENT_URL || process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadDir));

// Подключение к MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/adamas_jewelry')
  .then(() => console.log(' Успешное подключение к MongoDB'))
  .catch(err => console.error(' Ошибка подключения к MongoDB:', err));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API конфигуратора работает!' });
});

app.get('/api/metals/rates', async (req, res) => {
  try {
    const rates = await getPreciousMetalRates();
    res.json({ success: true, data: rates });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка получения курсов' });
  }
});

// Регистрируем роутер калькулятора
app.use('/api/pricing', pricingRoutes);

// Загрузка картинок товаров из админки
app.post('/api/admin/upload', requireAuth, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Недостаточно прав' });
  }

  uploadProductImagesMiddleware(req, res, (err) => {
    if (err) {
      const status = err.code === 'LIMIT_FILE_SIZE' ? 400 : 400;
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'Размер файла не должен превышать 10 МБ'
          : err.message || 'Ошибка загрузки файла';
      return res.status(status).json({ success: false, message });
    }

    const files = Array.isArray(req.files) ? req.files : [];
    if (files.length === 0) {
      return res.status(400).json({ success: false, message: 'Файлы не переданы' });
    }

    const urls = files.map((file) => `/uploads/${file.filename}`);
    return res.status(201).json({ success: true, urls });
  });
});

// Роут для сохранения заказа в базу данных
app.post('/api/orders', async (req, res) => {
  try {
    if (!JWT_SECRET) return res.status(500).json({ success: false, message: 'JWT_SECRET is not configured' });
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ success: false, message: 'Сервис заказов временно недоступен' });
    const { items, guestEmail } = req.body;
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({ success: false, message: 'Корзина пуста или содержит слишком много товаров' });
    }
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    let customer = null;
    if (token && scheme !== 'Bearer') return res.status(401).json({ success: false, message: 'Сессия недействительна или истекла' });
    if (token) {
      try {
        const payload = jwt.verify(token, JWT_SECRET);
        customer = await User.findById(payload.id).select('email isBlocked');
        if (!customer) return res.status(401).json({ success: false, message: 'Пользователь не найден' });
      } catch {
        return res.status(401).json({ success: false, message: 'Сессия недействительна или истекла' });
      }
    }
    const normalizedEmail = typeof guestEmail === 'string' ? guestEmail.trim().toLowerCase() : '';
    if (!customer && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: 'Для гостевого заказа укажите корректный email' });
    }

    const normalizedItems = [];
    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99 || typeof item.productId !== 'string' || typeof item.title !== 'string') {
        return res.status(400).json({ success: false, message: 'Некорректная позиция в заказе' });
      }
      let authoritativePrice;
      if (item.productId === 'custom-ring') {
        authoritativePrice = Number(item.price);
      } else {
        if (!mongoose.isValidObjectId(item.productId)) return res.status(400).json({ success: false, message: 'Некорректный товар' });
        const product = await Product.findById(item.productId).select('title price metal gem images').lean();
        if (!product) return res.status(400).json({ success: false, message: 'Товар больше не доступен' });
        authoritativePrice = product.price;
        normalizedItems.push({
          productId: product._id,
          title: product.title,
          metal: item.metal || product.metal,
          gem: item.gem || product.gem,
          size: typeof item.size === 'string' ? item.size : '',
          price: authoritativePrice,
          quantity,
          image: product.images?.[0] || '',
        });
        continue;
      }
      if (!Number.isFinite(authoritativePrice) || authoritativePrice <= 0) return res.status(400).json({ success: false, message: 'Некорректная цена изделия' });
      normalizedItems.push({
        productId: null,
        title: item.title.slice(0, 160),
        metal: typeof item.metal === 'string' ? item.metal.slice(0, 100) : '',
        gem: typeof item.gem === 'string' ? item.gem.slice(0, 100) : '',
        size: typeof item.size === 'string' ? item.size.slice(0, 20) : '',
        price: authoritativePrice,
        quantity,
        image: '',
      });
    }
    const total = normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({
      userId: customer?._id || null,
      items: normalizedItems,
      metal: normalizedItems.map(item => item.metal).filter(Boolean).join(', ').slice(0, 1000),
      gem: normalizedItems.map(item => item.gem).filter(Boolean).join(', ').slice(0, 1000),
      price: total,
      customerEmail: customer?.email || normalizedEmail,
      status: 'Ожидает оплаты',
      paymentStatus: 'pending',
    });
    return res.status(201).json({ success: true, orderId: order._id, order, payment: { status: 'pending', amount: total } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сохранения заказа' });
  }
});

// Роут для получения всех заказов (для админки)
app.get('/api/orders', requireAuth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Недостаточно прав' });
    // Получаем все заказы и сортируем так, чтобы новые были сверху (-1)
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка получения заказов' });
  }
});

app.get('/api/orders/mine', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id || req.user?.userId;
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({ success: false, message: 'Требуется авторизация' });
    }
    const orders = await Order.find({ userId }).sort({ createdAt: -1 }).lean();
    return res.json({ success: true, data: orders });
  } catch (error) {
    console.error('Customer orders lookup failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить ваши заказы' });
  }
});

app.get('/api/orders/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Некорректный номер заказа' });
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    const order = await Order.findById(req.params.id).lean();
    if (!order) return res.status(404).json({ success: false, message: 'Заказ не найден' });

    if (order.userId) {
      if (scheme !== 'Bearer' || !token || !JWT_SECRET) return res.status(401).json({ success: false, message: 'Войдите в аккаунт, чтобы посмотреть заказ' });
      const payload = jwt.verify(token, JWT_SECRET);
      if (String(order.userId) !== String(payload.id) && payload.role !== 'admin') return res.status(403).json({ success: false, message: 'Нет доступа к заказу' });
      const activeUser = await User.findById(payload.id).select('isBlocked email').lean();
      if (!activeUser || activeUser.isBlocked) return res.status(401).json({ success: false, message: 'Аккаунт недоступен' });
      if (String(order.userId) === String(payload.id) && order.customerEmail.toLowerCase() !== activeUser.email?.toLowerCase()) {
        return res.status(403).json({ success: false, message: 'Email заказа не совпадает с аккаунтом' });
      }
    } else {
      const email = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
      if (!email || email !== order.customerEmail.toLowerCase()) return res.status(403).json({ success: false, message: 'Для просмотра заказа требуется email покупателя' });
    }
    return res.json({ success: true, data: order });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') return res.status(401).json({ success: false, message: 'Сессия недействительна или истекла' });
    console.error('Order lookup failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить заказ' });
  }
});

app.post('/api/orders/:id/pay', async (req, res) => {
  const { cardNumber, expiry, cvv } = req.body;
  const digits = typeof cardNumber === 'string' ? cardNumber.replace(/\D/g, '') : '';
  const match = typeof expiry === 'string' ? expiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/) : null;
  const now = new Date();
  const expiryDate = match ? new Date(2000 + Number(match[2]), Number(match[1]), 1) : null;
  const validCard = digits.length === 16 && luhnCheck(digits);
  const validExpiry = expiryDate && expiryDate > new Date(now.getFullYear(), now.getMonth(), 1);
  const validCvv = typeof cvv === 'string' && /^\d{3,4}$/.test(cvv);

  if (!mongoose.isValidObjectId(req.params.id) || !validCard || !validExpiry || !validCvv) {
    return res.status(400).json({ success: false, message: 'Проверьте номер карты, срок действия и CVV' });
  }

  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Сервис оплаты временно недоступен' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Заказ не найден' });
    }

    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (order.userId) {
      if (scheme !== 'Bearer' || !token || !JWT_SECRET) {
        return res.status(401).json({ success: false, message: 'Войдите в аккаунт для оплаты этого заказа' });
      }
      const payload = jwt.verify(token, JWT_SECRET);
      if (String(order.userId) !== String(payload.id) && payload.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Нет доступа к заказу' });
      }
      const activeUser = await User.findById(payload.id).select('isBlocked email').lean();
      if (!activeUser || activeUser.isBlocked) {
        return res.status(401).json({ success: false, message: 'Аккаунт недоступен' });
      }
      if (String(order.userId) === String(payload.id) && order.customerEmail.toLowerCase() !== activeUser.email?.toLowerCase()) {
        return res.status(403).json({ success: false, message: 'Email заказа не совпадает с аккаунтом' });
      }
    } else if (!order.customerEmail) {
      return res.status(400).json({ success: false, message: 'У заказа отсутствует email покупателя' });
    } else {
      const guestEmail = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      if (!guestEmail || guestEmail !== order.customerEmail.toLowerCase()) {
        return res.status(403).json({ success: false, message: 'Email гостя не совпадает с email заказа' });
      }
    }

    if (order.paymentStatus === 'paid') {
      if (!order.receiptEmailSentAt && order.customerEmail) {
        try {
          const receipt = await sendOrderReceipt(order);
          if (receipt.sent) {
            order.receiptEmailSentAt = new Date();
            await order.save();
          }
        } catch (emailError) {
          console.error('Receipt email retry failed:', emailError);
        }
      }
      return res.json({ success: true, data: order, payment: { status: 'paid', reference: order.paymentReference } });
    }

    // Демонстрационная оплата: данные карты не сохраняются и никуда не отправляются.
    if (!order.customerEmail) {
      return res.status(400).json({ success: false, message: 'У заказа отсутствует email для чека' });
    }

    order.paymentStatus = 'paid';
    order.paymentReference = `DEMO-${Date.now()}`;
    order.status = 'Собирается на складе';
    await order.save();

    try {
      const receipt = await sendOrderReceipt(order);
      if (receipt.sent) {
        order.receiptEmailSentAt = new Date();
        await order.save();
      }
    } catch (emailError) {
      console.error('Receipt email failed:', emailError);
    }

    return res.json({ success: true, data: order, payment: { status: 'paid', reference: order.paymentReference } });
  } catch (error) {
    console.error('Demo payment failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось обработать демонстрационный платёж' });
  }
});

// ... после подключения других роутов (например, app.use('/api/pricing', pricingRoutes));
app.use('/api/products', productRoutes); // <-- Регистрируем роутер каталога
app.use('/api/collections', collectionRoutes);
// ... после подключения других роутов:
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

app.listen(PORT, () => {
  console.log(`Сервер успешно запущен: http://localhost:${PORT}`);
});