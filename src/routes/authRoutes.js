import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Product from '../models/Product.js';
import mongoose from 'mongoose';

const router = express.Router();
const getJwtSecret = () => process.env.JWT_SECRET;

// Регистрация
router.post('/register', async (req, res) => {
  try {
    if (!getJwtSecret()) return res.status(500).json({ success: false, message: 'JWT_SECRET is not configured' });
    const emailNormalized = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalized) || password.length < 10 || password.length > 128) {
      return res.status(400).json({ success: false, message: 'Укажите корректный email и пароль длиной от 10 до 128 символов' });
    }
    const existingUser = await User.findOne({ email: emailNormalized });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Пользователь с таким email уже существует' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ email: emailNormalized, password: hashedPassword, role: 'user' });
    await user.save();

    res.json({ success: true, message: 'Регистрация прошла успешно' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера при регистрации' });
  }
});

// Вход в систему
router.post('/login', async (req, res) => {
  try {
    if (!getJwtSecret()) return res.status(500).json({ success: false, message: 'JWT_SECRET is not configured' });
    const emailNormalized = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const user = await User.findOne({ email: emailNormalized });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Неверный email или пароль' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Неверный email или пароль' });
    }

    if (user.isBlocked) return res.status(403).json({ success: false, message: 'Аккаунт заблокирован. Обратитесь в службу поддержки.' });

    const token = jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), { expiresIn: '1d' });
    res.json({ success: true, token, role: user.role, email: user.email, wishlist: user.wishlist.map(id => String(id)) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера при входе' });
  }
});

router.get('/me', async (req, res) => {
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token || !getJwtSecret()) return res.status(401).json({ success: false, message: 'Требуется авторизация' });
    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findById(payload.id).select('email role wishlist isBlocked').lean();
    if (!user) return res.status(401).json({ success: false, message: 'Пользователь не найден' });
    if (user.isBlocked) return res.status(401).json({ success: false, message: 'Аккаунт заблокирован' });
    if (user.role !== payload.role) return res.status(401).json({ success: false, message: 'Роль аккаунта изменена. Войдите снова.' });
    return res.json({ success: true, data: { email: user.email, role: user.role, wishlist: user.wishlist.map(id => String(id)) } });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Сессия недействительна или истекла' });
  }
});

router.put('/wishlist', async (req, res) => {
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token || !getJwtSecret()) return res.status(401).json({ success: false, message: 'Требуется авторизация' });
    const payload = jwt.verify(token, getJwtSecret());
    if (!Array.isArray(req.body.ids) || req.body.ids.length > 500 || req.body.ids.some(id => !/^[a-f\d]{24}$/i.test(String(id)))) {
      return res.status(400).json({ success: false, message: 'Некорректный список избранного' });
    }
    const ids = [...new Set(req.body.ids.map(String))];
    const activeUser = await User.findById(payload.id).select('isBlocked').lean();
    if (!activeUser || activeUser.isBlocked) return res.status(401).json({ success: false, message: 'Аккаунт недоступен' });
    const validProductIds = await Product.countDocuments({ _id: { $in: ids } });
    if (validProductIds !== ids.length) return res.status(400).json({ success: false, message: 'В избранном есть несуществующий товар' });
    const user = await User.findByIdAndUpdate(payload.id, { wishlist: ids }, { new: true }).select('wishlist').lean();
    if (!user) return res.status(401).json({ success: false, message: 'Пользователь не найден' });
    return res.json({ success: true, wishlist: user.wishlist.map(id => String(id)) });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Сессия недействительна или истекла' });
  }
});

export default router;
