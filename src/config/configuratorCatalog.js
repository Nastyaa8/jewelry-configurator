// config/configuratorCatalog.js

export const CATEGORIES = {
  ring: {
    id: 'ring',
    title: 'Кольцо',
    hasSize: true,
    sizeLabel: 'Размер кольца',
    sizes: [15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19, 19.5, 20],
    defaultSize: 17,
    gemMultiplier: 1,
    models: {
      shank_classic: { id: 'shank_classic', title: 'Классика', volume: 0.22, workCost: 3000 },
      ring_solitaire: { id: 'ring_solitaire', title: 'Солитер', volume: 0.26, workCost: 4200 },
      ring_pave: { id: 'ring_pave', title: 'Дорожка / Паве', volume: 0.30, workCost: 5800 },
      shank_wide: { id: 'shank_wide', title: 'Широкое обручальное', volume: 0.38, workCost: 4000 }
    }
  },
  earrings: {
    id: 'earrings',
    title: 'Серьги',
    hasSize: false,
    gemMultiplier: 2, // В паре два камня
    models: {
      earrings_studs: { id: 'earrings_studs', title: 'Пусеты (гвоздики)', volume: 0.18, workCost: 3500 },
      earrings_drop: { id: 'earrings_drop', title: 'Подвесные серьги', volume: 0.32, workCost: 5500 },
      earrings_hoops: { id: 'earrings_hoops', title: 'Конго (кольца)', volume: 0.36, workCost: 4800 }
    }
  },
  pendant: {
    id: 'pendant',
    title: 'Подвеска',
    hasSize: false,
    gemMultiplier: 1,
    models: {
      pendant_drop: { id: 'pendant_drop', title: 'Капля с камнем', volume: 0.15, workCost: 2800 },
      pendant_medallion: { id: 'pendant_medallion', title: 'Медальон', volume: 0.28, workCost: 4500 }
    }
  },
  bracelet: {
    id: 'bracelet',
    title: 'Браслет',
    hasSize: true,
    sizeLabel: 'Длина (см)',
    sizes: [16, 17, 18, 19, 20, 21],
    defaultSize: 18,
    gemMultiplier: 1,
    models: {
      bracelet_chain: { id: 'bracelet_chain', title: 'Цепной с вставкой', volume: 0.45, workCost: 4500 },
      bracelet_bangle: { id: 'bracelet_bangle', title: 'Жёсткий бэнгл', volume: 0.85, workCost: 7500 }
    }
  }
};

export const METALS = {
  white: {
    id: 'white',
    title: 'Белое золото 585°',
    colorHex: '#E5E7EB',
    type: 'gold',
    fineness: 0.585,
    density: 13.5,
    markup: 0.22
  },
  yellow: {
    id: 'yellow',
    title: 'Жёлтое золото 585°',
    colorHex: '#EAB308',
    type: 'gold',
    fineness: 0.585,
    density: 13.2,
    markup: 0.20
  },
  yellow_18k: {
    id: 'yellow_18k',
    title: 'Жёлтое золото 750° (18K)',
    colorHex: '#D97706',
    type: 'gold',
    fineness: 0.750,
    density: 15.2,
    markup: 0.24
  },
  rose: {
    id: 'rose',
    title: 'Розовое золото 585°',
    colorHex: '#E5989B',
    type: 'gold',
    fineness: 0.585,
    density: 13.2,
    markup: 0.22
  },
  platinum: {
    id: 'platinum',
    title: 'Платина 950°',
    colorHex: '#CBD5E1',
    type: 'platinum',
    fineness: 0.950,
    density: 21.4,
    markup: 0.25
  },
  silver: {
    id: 'silver',
    title: 'Серебро 925°',
    colorHex: '#F3F4F6',
    type: 'silver',
    fineness: 0.925,
    density: 10.3,
    markup: 0.30
  }
};

export const GEMS = {
  diamond: { id: 'diamond', title: 'Бриллиант (0.1 ct)', price: 15000 },
  sapphire: { id: 'sapphire', title: 'Синий Сапфир', price: 11000 },
  ruby: { id: 'ruby', title: 'Природный Рубин', price: 9500 },
  emerald: { id: 'emerald', title: 'Изумруд', price: 12500 },
  topaz: { id: 'topaz', title: 'Голубой Топаз', price: 3200 },
  none: { id: 'none', title: 'Без вставки', price: 0 }
};

// Алиасы для совместимости со старыми ключами
export const METAL_ALIASES = {
  gold_585: 'yellow',
  gold: 'yellow',
  gold_white_585: 'white',
  gold_rose_585: 'rose',
  pink: 'rose',
  silver_925: 'silver',
  platinum_950: 'platinum'
};

export const GEM_ALIASES = {
  diamond_01: 'diamond',
  sapphire_01: 'sapphire',
  ruby_01: 'ruby',
  emerald_01: 'emerald'
};