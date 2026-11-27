import { getPreciousMetalRates } from '../services/cbrService.js';

// Временные справочники с новыми позициями
const MOCK_METALS = {
  'gold_585': { title: 'Желтое золото 585°', type: 'gold', fineness: 0.585, density: 13.2, markup: 0.20 },
  'gold_rose_585': { title: 'Розовое золото 585°', type: 'gold', fineness: 0.585, density: 13.2, markup: 0.22 },
  'silver_925': { title: 'Серебро 925°', type: 'silver', fineness: 0.925, density: 10.3, markup: 0.30 }
};

const MOCK_PARTS = {
  'shank_classic': { title: 'Классическая шинка', volume: 0.22, workCost: 3000 },
  'shank_wide': { title: 'Массивная широкая шинка', volume: 0.35, workCost: 4000 },
  'shank_twisted': { title: 'Узорчатая шинка', volume: 0.26, workCost: 5500 }
};

const MOCK_GEMS = {
  'diamond_01': { title: 'Бриллиант (0.1 ct)', price: 15000 },
  'ruby_01': { title: 'Природный Рубин', price: 9500 },
  'sapphire_01': { title: 'Синий Сапфир', price: 11000 },
  'emerald_01': { title: 'Изумруд', price: 12500 },
  'none': { title: 'Без вставки', price: 0 }
};

export const calculatePrice = async (req, res) => {
  try {
    const { metalCode = 'gold_585', partCode = 'shank_classic', gemCode = 'diamond_01' } = req.body;

    const metal = MOCK_METALS[metalCode] || MOCK_METALS['gold_585'];
    const part = MOCK_PARTS[partCode] || MOCK_PARTS['shank_classic'];
    const gem = MOCK_GEMS[gemCode] || MOCK_GEMS['none'];

    const rates = await getPreciousMetalRates();
    const baseRate = rates[metal.type] || 7500; // Резервный курс на случай сбоя ЦБ

    const weightGrams = +(part.volume * metal.density).toFixed(2);
    const lossFactor = 1.08; 
    const metalCost = weightGrams * baseRate * metal.fineness * lossFactor * (1 + metal.markup);

    const totalPrice = Math.round(metalCost + part.workCost + gem.price);

    res.json({
      success: true,
      totalPrice: totalPrice,
      breakdown: {
        metalTitle: metal.title,
        partTitle: part.title,
        weight: `${weightGrams} г.`,
        metalCost: Math.round(metalCost),
        gemTitle: gem.title,
        gemPrice: gem.price,
        workCost: part.workCost
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Ошибка при расчете' });
  }
};