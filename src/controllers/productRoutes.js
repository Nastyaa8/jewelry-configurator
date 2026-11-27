import express from 'express';
import Product from '../models/Product.js';

const router = express.Router();

// Получить все товары
router.get('/', async (req, res) => {
  try {
    let products = await Product.find();

    // Если база пустая, автоматически создадим несколько красивых демо-товаров
    if (products.length === 0) {
      const initialProducts = [
        { title: 'Колье «Эхинацея»', category: 'necklaces', price: 145000, metal: 'Белое золото 750', gem: 'Бриллиант', description: 'Изысканное колье с распустившимися лепестками из белого золота.', imageBg: 'linear-gradient(135deg, #1f1b12 0%, #0d0a07 100%)', images: [] },
        { title: 'Серьги «Капля росы»', category: 'earrings', price: 89000, metal: 'Желтое золото 585', gem: 'Сапфир', description: 'Элегантные подвесные серьги с глубоким синим сапфиром.', imageBg: 'linear-gradient(135deg, #121a24 0%, #080b0f 100%)', images: [] },
        { title: 'Браслет «Царское плетение»', category: 'bracelets', price: 210000, metal: 'Розовое золото 750', gem: 'Рубин', description: 'Массивный браслет ручной работы с инкрустацией рубинов.', imageBg: 'linear-gradient(135deg, #241215 0%, #0f0708 100%)', images: [] },
        { title: 'Кольцо «Северная звезда»', category: 'rings', price: 115000, metal: 'Белое золото 585', gem: 'Бриллиант', description: 'Классическое помолвочное кольцо с центральным бриллиантом.', imageBg: 'linear-gradient(135deg, #181d24 0%, #0a0c0f 100%)', images: [] }
      ];
      products = await Product.insertMany(initialProducts);
    }

    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка получения каталога' });
  }
});

export default router;
