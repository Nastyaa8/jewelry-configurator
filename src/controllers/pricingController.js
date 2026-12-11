import { getPreciousMetalRates } from '../services/cbrService.js';

const METALS = {
  white: { title: 'Белое золото / платина', type: 'gold', fineness: 0.585, markup: 0.24 },
  gold_white_585: { title: 'Белое золото 585°', type: 'gold', fineness: 0.585, markup: 0.24 },
  yellow: { title: 'Желтое золото 585°', type: 'gold', fineness: 0.585, markup: 0.20 },
  gold: { title: 'Желтое золото 585°', type: 'gold', fineness: 0.585, markup: 0.20 },
  gold_585: { title: 'Желтое золото 585°', type: 'gold', fineness: 0.585, markup: 0.20 },
  rose: { title: 'Розовое золото 585°', type: 'gold', fineness: 0.585, markup: 0.22 },
  pink: { title: 'Розовое золото 585°', type: 'gold', fineness: 0.585, markup: 0.22 },
  gold_rose_585: { title: 'Розовое золото 585°', type: 'gold', fineness: 0.585, markup: 0.22 },
  silver: { title: 'Серебро 925°', type: 'silver', fineness: 0.925, markup: 0.30 },
  silver_925: { title: 'Серебро 925°', type: 'silver', fineness: 0.925, markup: 0.30 }
};

const PARTS = {
  shank_classic: { title: 'Классическая шинка', volume: 0.22, density: 13.2, workCost: 3000 },
  shank_wide: { title: 'Массивная широкая шинка', volume: 0.35, density: 13.2, workCost: 4000 },
  shank_twisted: { title: 'Узорчатая шинка', volume: 0.26, density: 13.2, workCost: 5500 }
};

const GEMS = {
  diamond: { title: 'Бриллиант', price: 15000 },
  diamond_01: { title: 'Бриллиант (0.1 ct)', price: 15000 },
  sapphire: { title: 'Сапфир', price: 11000 },
  sapphire_01: { title: 'Синий Сапфир', price: 11000 },
  ruby: { title: 'Рубин', price: 9500 },
  ruby_01: { title: 'Природный Рубин', price: 9500 },
  emerald: { title: 'Изумруд', price: 12500 },
  emerald_01: { title: 'Изумруд', price: 12500 },
  none: { title: 'Без вставки', price: 0 }
};

const FALLBACK_RATES = {
  gold: 7500,
  silver: 88,
  platinum: 2800
};

function getSizeMultiplier(rawSize) {
  const size = Number(rawSize);
  if (!Number.isFinite(size) || size <= 0) return 1;
  return Math.max(0.75, Math.min(1.5, 1 + (size - 17) * 0.035));
}

export const calculatePrice = async (req, res) => {
  try {
    const {
      metal,
      metalCode,
      gem,
      gemCode,
      part,
      partCode,
      size,
      weight
    } = req.body || {};

    const normalizedMetalKey = String(metal || metalCode || 'yellow').toLowerCase();
    const normalizedGemKey = String(gem || gemCode || 'none').toLowerCase();
    const normalizedPartKey = String(part || partCode || 'shank_classic').toLowerCase();

    const metalConfig = METALS[normalizedMetalKey] || METALS.yellow;
    const gemConfig = GEMS[normalizedGemKey] || GEMS.none;
    const partConfig = PARTS[normalizedPartKey] || PARTS.shank_classic;

    const rates = await getPreciousMetalRates();
    const baseRate = rates?.[metalConfig.type] || FALLBACK_RATES[metalConfig.type] || 7500;

    const numericWeight = Number(weight);
    const weightGrams = Number.isFinite(numericWeight) && numericWeight > 0
      ? +numericWeight.toFixed(2)
      : +(partConfig.volume * partConfig.density * getSizeMultiplier(size)).toFixed(2);

    const lossFactor = 1.08;
    const metalCost = weightGrams * baseRate * metalConfig.fineness * lossFactor * (1 + metalConfig.markup);
    const totalPrice = Math.round(metalCost + partConfig.workCost + gemConfig.price);

    return res.json({
      success: true,
      totalPrice,
      breakdown: {
        metalTitle: metalConfig.title,
        partTitle: partConfig.title,
        size: size ?? 17,
        weight: `${weightGrams} г.`,
        metalCost: Math.round(metalCost),
        gemTitle: gemConfig.title,
        gemPrice: gemConfig.price,
        workCost: partConfig.workCost
      }
    });
  } catch (error) {
    console.error('Ошибка при расчете стоимости:', error);
    return res.status(500).json({ success: false, message: 'Ошибка при расчете' });
  }
};