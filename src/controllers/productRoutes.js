import express from 'express';
import Product from '../models/Product.js';

const router = express.Router();

// Получить все товары
router.get('/', async (req, res) => {
  try {
    let products = await Product.find();

    // Если база пустая, автоматически создадим несколько красивых демо-товаров
    

    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка получения каталога' });
  }
});

export default router;
