// controllers/pricingController.js
import { getPreciousMetalRates } from '../services/cbrService.js';
import {
  CATEGORIES,
  METALS,
  GEMS,
  METAL_ALIASES,
  GEM_ALIASES
} from '../config/configuratorCatalog.js';

const FALLBACK_RATES = {
  gold: 7500,
  silver: 88,
  platinum: 2800
};

function getSizeMultiplier(category, rawSize) {
  if (!category.hasSize) return 1;
  const size = Number(rawSize);
  const baseSize = category.defaultSize || 17;
  if (!Number.isFinite(size) || size <= 0) return 1;
  return Math.max(0.75, Math.min(1.5, 1 + (size - baseSize) * 0.035));
}

export function computeConfigurationPrice(payload, rates) {
  const {
    category: rawCategory = 'ring',
    model,
    part,
    partCode,
    metal: rawMetal = 'white',
    metalCode,
    gem: rawGem = 'none',
    gemCode,
    size
  } = payload || {};

  const categoryKey = String(rawCategory).toLowerCase();
  const categoryConfig = CATEGORIES[categoryKey] || CATEGORIES.ring;

  const modelKeys = Object.keys(categoryConfig.models);
  const requestedModel = String(model || part || partCode || modelKeys[0]);
  const modelConfig = categoryConfig.models[requestedModel] || categoryConfig.models[modelKeys[0]];

  const incomingMetal = String(rawMetal || metalCode || 'white').toLowerCase();
  const resolvedMetalKey = METAL_ALIASES[incomingMetal] || incomingMetal;
  const metalConfig = METALS[resolvedMetalKey] || METALS.white;

  const incomingGem = String(rawGem || gemCode || 'none').toLowerCase();
  const resolvedGemKey = GEM_ALIASES[incomingGem] || incomingGem;
  const gemConfig = GEMS[resolvedGemKey] || GEMS.none;

  const baseRate = rates?.[metalConfig.type] || FALLBACK_RATES[metalConfig.type] || 7500;
  const sizeMultiplier = getSizeMultiplier(categoryConfig, size);

  const weightGrams = +(modelConfig.volume * metalConfig.density * sizeMultiplier).toFixed(2);
  const lossFactor = 1.08;
  const metalCost = weightGrams * baseRate * metalConfig.fineness * lossFactor * (1 + metalConfig.markup);

  const gemCount = gemConfig.id === 'none' ? 0 : (categoryConfig.gemMultiplier || 1);
  const totalGemPrice = gemConfig.price * gemCount;

  const totalPrice = Math.round(metalCost + modelConfig.workCost + totalGemPrice);

  return {
    totalPrice,
    breakdown: {
      categoryId: categoryConfig.id,
      categoryTitle: categoryConfig.title,
      modelId: modelConfig.id,
      partTitle: modelConfig.title,
      metalId: metalConfig.id,
      metalTitle: metalConfig.title,
      size: categoryConfig.hasSize ? (Number(size) || categoryConfig.defaultSize) : null,
      weight: `${weightGrams} г.`,
      weightGrams,
      metalCost: Math.round(metalCost),
      gemId: gemConfig.id,
      gemTitle: gemCount > 1 ? `${gemConfig.title} × ${gemCount}` : gemConfig.title,
      gemPrice: totalGemPrice,
      workCost: modelConfig.workCost
    }
  };
}

export const getConfiguratorOptions = (req, res) => {
  res.json({
    success: true,
    data: {
      categories: Object.values(CATEGORIES).map(cat => ({
        ...cat,
        models: Object.values(cat.models)
      })),
      metals: Object.values(METALS),
      gems: Object.values(GEMS)
    }
  });
};

export const calculatePrice = async (req, res) => {
  try {
    const rates = await getPreciousMetalRates();
    const result = computeConfigurationPrice(req.body, rates);

    return res.json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('Ошибка при расчете стоимости:', error);
    return res.status(500).json({ success: false, message: 'Ошибка при расчете' });
  }
};