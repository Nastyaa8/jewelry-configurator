import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Product from '../models/Product.js';

const router = express.Router();
const getJwtSecret = () => process.env.JWT_SECRET;

function extractBearerToken(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

function serializeUserProfile(userDoc) {
  const role = userDoc.role || 'user';
  const wishlist = Array.isArray(userDoc.wishlist) ? userDoc.wishlist.map(String) : [];

  return {
    name: userDoc.name || '',
    email: userDoc.email,
    phone: userDoc.phone || '',
    address: userDoc.address || '',
    city: userDoc.city || '',
    role,
    wishlist,
  };
}

// Регистрация нового пользователя
router.post('/register', async (req, res) => {
  try {
    if (!getJwtSecret()) {
      return res.status(500).json({ success: false, message: 'JWT_SECRET is not configured' });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
    const emailNormalized =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalized) ||
      password.length < 10 ||
      password.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: 'Укажите корректный email и пароль длиной от 10 до 128 символов',
      });
    }

    const existingUser = await User.findOne({ email: emailNormalized });
    if (existingUser) {
      return res
        .status(400)
        .json({ success: false, message: 'Пользователь с таким email уже существует' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email: emailNormalized,
      password: hashedPassword,
      role: 'user',
      wishlist: [],
    });
    await user.save();

    return res.json({ success: true, message: 'Регистрация прошла успешно' });
  } catch (error) {
    console.error('REGISTER ERROR:', error);
    return res.status(500).json({ success: false, message: 'Ошибка сервера при регистрации' });
  }
});

// Вход в систему
router.post('/login', async (req, res) => {
  try {
    if (!getJwtSecret()) {
      return res.status(500).json({ success: false, message: 'JWT_SECRET is not configured' });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const emailNormalized =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!emailNormalized || !password) {
      return res.status(400).json({ success: false, message: 'Введите email и пароль' });
    }

    const user = await User.findOne({ email: emailNormalized }).select('+password');
    if (!user || typeof user.password !== 'string' || !user.password) {
      return res.status(400).json({ success: false, message: 'Неверный email или пароль' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Неверный email или пароль' });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Аккаунт заблокирован. Обратитесь в службу поддержки.',
      });
    }

    const role = user.role || 'user';
    const token = jwt.sign({ id: user._id, role }, getJwtSecret(), { expiresIn: '1d' });
    const profile = serializeUserProfile(user);

    return res.json({
      success: true,
      token,
      ...profile,
    });
  } catch (error) {
    console.error('LOGIN ERROR:', error);
    return res.status(500).json({ success: false, message: 'Ошибка сервера при входе' });
  }
});

// Проверка текущей сессии и получение данных профиля
router.get('/me', async (req, res) => {
  try {
    const token = extractBearerToken(req);
    if (!token || !getJwtSecret()) {
      return res.status(401).json({ success: false, message: 'Требуется авторизация' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findById(payload.id)
      .select('name email phone address city role wishlist isBlocked')
      .lean();

    if (!user) {
      return res.status(401).json({ success: false, message: 'Пользователь не найден' });
    }
    if (user.isBlocked) {
      return res.status(401).json({ success: false, message: 'Аккаунт заблокирован' });
    }

    const currentRole = user.role || 'user';
    if (currentRole !== payload.role) {
      return res
        .status(401)
        .json({ success: false, message: 'Роль аккаунта изменена. Войдите снова.' });
    }

    return res.json({
      success: true,
      data: serializeUserProfile(user),
    });
  } catch (error) {
    console.error('AUTH ME ERROR:', error.message);
    return res.status(401).json({ success: false, message: 'Сессия недействительна или истекла' });
  }
});

// Обновление данных профиля текущего пользователя
router.patch('/me', async (req, res) => {
  try {
    const token = extractBearerToken(req);
    if (!token || !getJwtSecret()) {
      return res.status(401).json({ success: false, message: 'Требуется авторизация' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const currentUser = await User.findById(payload.id).select('email role wishlist isBlocked');

    if (!currentUser) {
      return res.status(401).json({ success: false, message: 'Пользователь не найден' });
    }
    if (currentUser.isBlocked) {
      return res.status(401).json({ success: false, message: 'Аккаунт заблокирован' });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const updates = {};

    if (typeof body.name === 'string') {
      updates.name = body.name.trim().slice(0, 80);
    }
    if (typeof body.phone === 'string') {
      updates.phone = body.phone.trim().slice(0, 30);
    }
    if (typeof body.address === 'string') {
      updates.address = body.address.trim().slice(0, 240);
    }
    if (typeof body.city === 'string') {
      updates.city = body.city.trim().slice(0, 100);
    }
    if (typeof body.email === 'string') {
      const nextEmail = body.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
        return res.status(400).json({ success: false, message: 'Укажите корректный email' });
      }
      if (nextEmail !== currentUser.email) {
        const taken = await User.findOne({
          email: nextEmail,
          _id: { $ne: currentUser._id },
        }).lean();
        if (taken) {
          return res.status(400).json({ success: false, message: 'Этот email уже используется' });
        }
        updates.email = nextEmail;
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      currentUser._id,
      { $set: updates },
      { new: true }
    )
      .select('name email phone address city role wishlist')
      .lean();

    return res.json({
      success: true,
      message: 'Данные профиля сохранены',
      data: serializeUserProfile(updatedUser),
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Сессия недействительна или истекла' });
    }
    console.error('UPDATE PROFILE ERROR:', error);
    return res.status(500).json({ success: false, message: 'Не удалось сохранить данные профиля' });
  }
});

// Синхронизация списка желаний пользователя
router.put('/wishlist', async (req, res) => {
  try {
    const token = extractBearerToken(req);
    if (!token || !getJwtSecret()) {
      return res.status(401).json({ success: false, message: 'Требуется авторизация' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    if (!Array.isArray(body.ids) || body.ids.length > 500) {
      return res.status(400).json({ success: false, message: 'Некорректный список избранного' });
    }

    const activeUser = await User.findById(payload.id).select('isBlocked').lean();
    if (!activeUser || activeUser.isBlocked) {
      return res.status(401).json({ success: false, message: 'Аккаунт недоступен' });
    }

    const candidateIds = [
      ...new Set(
        body.ids
          .map(String)
          .filter(id => /^[a-f\d]{24}$/i.test(id))
      ),
    ];

    const existingProducts = await Product.find({ _id: { $in: candidateIds } })
      .select('_id')
      .lean();
    const validIds = existingProducts.map(p => String(p._id));

    const user = await User.findByIdAndUpdate(
      payload.id,
      { wishlist: validIds },
      { new: true }
    )
      .select('wishlist')
      .lean();

    if (!user) {
      return res.status(401).json({ success: false, message: 'Пользователь не найден' });
    }

    const savedWishlist = Array.isArray(user.wishlist) ? user.wishlist.map(String) : [];
    return res.json({ success: true, wishlist: savedWishlist });
  } catch (error) {
    console.error('WISHLIST SYNC ERROR:', error.message);
    return res.status(401).json({ success: false, message: 'Сессия недействительна или истекла' });
  }
});

export default router;
