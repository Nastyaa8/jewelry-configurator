export const ALL_COLLECTIONS = [
  { id: 'all', label: 'Все' },
  { id: 'moving-diamond', label: 'Подвижный бриллиант' }
];

export const FALLBACK_NEW_COLLECTION = [
  // --- КОЛЬЕ И ПОДВЕСКИ (necklaces) ---

  // --- БРАСЛЕТЫ (bracelets) ---
];

export const DANCING_STONES_PRODUCTS = [
  {
    _id: 'dance-01',
    title: 'Колье Moving Diamond Solitaire',
    collectionSlug: 'moving-diamond',
    collectionName: 'Подвижный бриллиант',
    category: 'necklaces',
    metal: 'Белое золото 585',
    gem: 'Подвижный бриллиант 0.18 ct',
    price: 164000,
    sizes: ['40', '42', '45'],
    description: 'Центральный бриллиант закреплён на двух микроштифтах внутри каплевидной оправы и непрерывно мерцает при каждом движении.',
    images: ['/images/catalog/necklace01-1.webp', '/images/catalog/necklace01-2.jpg'],
    gemAnchor: { x: '50%', y: '56%' },
    isDancing: true,
    isNew: true
  },
  {
    _id: 'dance-02-moving',
    title: 'Серьги Moving Diamond Halo Sapphire',
    collectionSlug: 'moving-diamond',
    collectionName: 'Подвижный бриллиант',
    category: 'earrings',
    metal: 'Белое золото 585',
    gem: 'Подвижный бриллиант',
    price: 192000,
    sizes: ['16', '17'],
    description: 'Подвижные бриллианты в свободном подвесе внутри ореола улавливают малейшее движение головы.',
    images: ['/images/catalog/earling21.webp', '/images/catalog/earling21-1.jpg'],
    gemAnchor: { x: '50%', y: '58%' },
    isDancing: true,
    isNew: true
  },
  {
    _id: 'dance-03',
    title: 'Кольцо Moving Diamond Drop Emerald',
    collectionSlug: 'moving-diamond',
    collectionName: 'Подвижный бриллиант',
    category: 'rings',
    metal: 'Жёлтое золото 585',
    gem: 'Подвижный бриллиант',
    price: 148500,
    sizes: ['16', '17', '18', '19'],
    description: 'Открытая архитектура каста позволяет подвижному бриллианту мягко вибрировать и отражать свет под любым углом.',
    images: ['/images/catalog/ring03-1.webp', '/images/catalog/ring03-2.jpg'],
    gemAnchor: { x: '50%', y: '48%' },
    isDancing: true,
    isNew: true
  },
  {
    _id: 'dance-04',
    title: 'Браслет Moving Diamond Drop',
    collectionSlug: 'moving-diamond',
    collectionName: 'Подвижный бриллиант',
    category: 'bracelets',
    metal: 'Красное золото 585',
    gem: 'Подвижный бриллиант',
    price: 135000,
    sizes: ['16', '17', '18'],
    description: 'Центральный медальон на тонкой цепи с парящим подвижным бриллиантом круглой огранки.',
    images: ['/images/catalog/ring04-1.webp', '/images/catalog/ring04-2.jpg'],
    gemAnchor: { x: '50%', y: '52%' },
    isDancing: true,
    isNew: true
  }
];

export const ALL_NEW_COLLECTION_PRODUCTS = [
  ...FALLBACK_NEW_COLLECTION,
  ...DANCING_STONES_PRODUCTS
];