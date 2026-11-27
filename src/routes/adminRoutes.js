import express from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();
const ORDER_STATUSES = ['Ожидает оплаты', 'Собирается на складе', 'В пути', 'Доставлен'];

router.use(requireAuth, requireAdmin);

router.get('/me', (req, res) => res.json({ success: true, data: { id: req.user.id, role: req.user.role } }));

router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    return res.json({ success: true, data: orders });
  } catch (error) {
    console.error('Admin order list failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить заказы' });
  }
});

router.get('/orders/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Некорректный ID заказа' });
  try {
    const order = await Order.findById(req.params.id).lean();
    if (!order) return res.status(404).json({ success: false, message: 'Заказ не найден' });
    return res.json({ success: true, data: order });
  } catch (error) {
    console.error('Admin order lookup failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить заказ' });
  }
});

router.get('/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).lean();
    return res.json({ success: true, data: products });
  } catch (error) {
    console.error('Admin product list failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить товары' });
  }
});

router.patch('/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!mongoose.isValidObjectId(req.params.id) || !ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ success: false, message: 'Некорректный заказ или статус' });
  }
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Заказ не найден' });
    if (order.paymentStatus !== 'paid' && status !== 'Ожидает оплаты') {
      return res.status(409).json({ success: false, message: 'Нельзя менять статус доставки до подтверждения оплаты' });
    }
    order.status = status;
    await order.save();
    return res.json({ success: true, data: order });
  } catch (error) {
    console.error('Admin order status update failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось обновить статус заказа' });
  }
});

router.get('/customers', async (req, res) => {
  try {
    const customers = await User.find().select('email role isBlocked createdAt').sort({ createdAt: -1 }).lean();
    return res.json({ success: true, data: customers });
  } catch (error) {
    console.error('Admin customer list failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить клиентов' });
  }
});

router.patch('/customers/:id', async (req, res) => {
  const { role, isBlocked } = req.body || {};
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Некорректный ID пользователя' });
  if (!['user', 'admin'].includes(role) && typeof isBlocked !== 'boolean') {
    return res.status(400).json({ success: false, message: 'Укажите новую роль или состояние блокировки' });
  }
  if (String(req.user.id) === req.params.id && (role === 'user' || isBlocked === true)) {
    return res.status(400).json({ success: false, message: 'Нельзя снять собственную роль администратора или заблокировать свой аккаунт' });
  }
  const update = {};
  if (['user', 'admin'].includes(role)) update.role = role;
  if (typeof isBlocked === 'boolean') update.isBlocked = isBlocked;
  try {
    if (role === 'user') {
      const target = await User.findById(req.params.id).select('role').lean();
      if (target?.role === 'admin' && await User.countDocuments({ role: 'admin', isBlocked: false }) <= 1) {
        return res.status(409).json({ success: false, message: 'Нельзя снять роль с последнего активного администратора' });
      }
    }
    if (isBlocked === true && role !== 'admin') {
      const target = await User.findById(req.params.id).select('role isBlocked').lean();
      if (target?.role === 'admin' && !target.isBlocked && await User.countDocuments({ role: 'admin', isBlocked: false }) <= 1) {
        return res.status(409).json({ success: false, message: 'Нельзя заблокировать последнего активного администратора' });
      }
    }
    const customer = await User.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true })
      .select('email role isBlocked createdAt').lean();
    if (!customer) return res.status(404).json({ success: false, message: 'Пользователь не найден' });
    return res.json({ success: true, data: customer });
  } catch (error) {
    console.error('Admin customer update failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось обновить пользователя' });
  }
});

router.delete('/customers/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Некорректный ID пользователя' });
  if (String(req.user.id) === req.params.id) return res.status(400).json({ success: false, message: 'Нельзя удалить собственный аккаунт' });
  try {
    const customer = await User.findById(req.params.id).select('_id role').lean();
    if (!customer) return res.status(404).json({ success: false, message: 'Пользователь не найден' });
    if (customer.role === 'admin' && await User.countDocuments({ role: 'admin', isBlocked: false }) <= 1) {
      return res.status(409).json({ success: false, message: 'Нельзя удалить последнего активного администратора' });
    }
    await User.deleteOne({ _id: customer._id });
    return res.json({ success: true, id: String(customer._id) });
  } catch (error) {
    console.error('Admin customer delete failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось удалить пользователя' });
  }
});

router.post('/products', async (req, res) => {
  const { title, category, price, metal, gem, description, images } = req.body;
  const normalizedImages = Array.isArray(images) ? images : [];
  if (!title?.trim() || !category?.trim() || !metal?.trim() || !gem?.trim() || !Number.isFinite(Number(price)) || Number(price) < 0) {
    return res.status(400).json({ success: false, message: 'Заполните название, категорию, металл, камень и корректную цену' });
  }
  if (normalizedImages.length > 12 || normalizedImages.some(url => typeof url !== 'string' || !/^https?:\/\//i.test(url.trim()))) {
    return res.status(400).json({ success: false, message: 'Укажите не более 12 корректных HTTP(S) ссылок на фотографии' });
  }
  const imageUrls = normalizedImages.map(url => url.trim());
  if (imageUrls.some(url => url.length > 2048)) {
    return res.status(400).json({ success: false, message: 'Ссылка на изображение слишком длинная' });
  }
  try {
    const product = await Product.create({
      title: title.trim(), category: category.trim(), price: Number(price), metal: metal.trim(), gem: gem.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      images: imageUrls,
    });
    return res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error('Admin product creation failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось создать товар' });
  }
});

router.patch('/products/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Некорректный ID товара' });
  }
  const allowed = ['title', 'category', 'price', 'metal', 'gem', 'description', 'images'];
  const update = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key)));
  if ('title' in update && (typeof update.title !== 'string' || !update.title.trim())) return res.status(400).json({ success: false, message: 'Некорректное название товара' });
  if ('category' in update && (typeof update.category !== 'string' || !update.category.trim())) return res.status(400).json({ success: false, message: 'Некорректная категория' });
  if ('price' in update && (!Number.isFinite(Number(update.price)) || Number(update.price) < 0)) return res.status(400).json({ success: false, message: 'Некорректная цена' });
  if ('images' in update && (!Array.isArray(update.images) || update.images.length > 12 || update.images.some(url => typeof url !== 'string' || !/^https?:\/\//i.test(url.trim()) || url.trim().length > 2048))) {
    return res.status(400).json({ success: false, message: 'Некорректный список ссылок на изображения' });
  }
  try {
    if (typeof update.title === 'string') update.title = update.title.trim();
    if (typeof update.category === 'string') update.category = update.category.trim();
    if ('price' in update) update.price = Number(update.price);
    if ('images' in update) update.images = update.images.map(url => url.trim());
    for (const key of ['metal', 'gem', 'description']) if (typeof update[key] === 'string') update[key] = update[key].trim();
    const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Товар не найден' });
    return res.json({ success: true, data: product });
  } catch (error) {
    console.error('Admin product update failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось обновить товар' });
  }
});

export default router;
