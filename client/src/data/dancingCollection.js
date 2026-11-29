export const WINTER_COLLECTIONS = [
  { id: 'all', label: 'Все праздничные новинки' },
  { id: 'winter-solstice', label: 'Winter Solstice' },
  { id: 'midnight-frost', label: 'Midnight Frost' },
  { id: 'gilded-eve', label: 'Gilded Eve' },
  { id: 'crystal-bell', label: 'Crystal Bell' }
];

export const DANCING_COLLECTIONS = [
  { id: 'all', label: 'Все изделия с подвижным камнем' },
  { id: 'kinetic-light', label: 'Kinetic Light' },
  { id: 'floating-halo', label: 'Floating Halo' },
  { id: 'stellar-drop', label: 'Stellar Drop' }
];

export const FALLBACK_NEW_COLLECTION = [
  // --- КОЛЬЦА (rings) ---
  {
    _id: 'prod-01',
    title: 'Кольцо Winter Solstice Solitaire',
    collectionSlug: 'winter-solstice',
    collectionName: 'Winter Solstice',
    category: 'rings',
    metal: 'Белое золото 585',
    gem: 'Бриллиант',
    price: 154000,
    sizes: ['16', '17', '18', '19'],
    description: 'Лаконичная шинка и чистый свет бриллианта круглой огранки в крапановом касте.',
    images: ['/images/catalog/ring.jpg', '/images/catalog/ring.1.jpg'],
    isNew: true
  },
  {
    _id: 'prod-02',
    title: 'Кольцо Midnight Frost Sapphire Halo',
    collectionSlug: 'midnight-frost',
    collectionName: 'Midnight Frost',
    category: 'rings',
    metal: 'Белое золото 585',
    gem: 'Сапфир и бриллианты',
    price: 189000,
    sizes: ['16', '17', '18', '19'],
    description: 'Глубокий синий сапфир в морозном ореоле из шестнадцати бриллиантов.',
    images: ['/images/catalog/ring-02-1.jpg', '/images/catalog/ring-02-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-03',
    title: 'Кольцо Gilded Eve Emerald Line',
    collectionSlug: 'gilded-eve',
    collectionName: 'Gilded Eve',
    category: 'rings',
    metal: 'Жёлтое золото 585',
    gem: 'Изумруд',
    price: 142500,
    sizes: ['16', '17', '18', '19'],
    description: 'Тёплое жёлтое золото и насыщенный изумруд багетной огранки.',
    images: ['/images/catalog/ring-03-1.jpg', '/images/catalog/ring-03-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-04',
    title: 'Кольцо Crystal Bell Topaz',
    collectionSlug: 'crystal-bell',
    collectionName: 'Crystal Bell',
    category: 'rings',
    metal: 'Серебро 925',
    gem: 'Топаз Sky Blue',
    price: 24900,
    sizes: ['16', '17', '18', '19'],
    description: 'Небесно-голубой топаз в родированном серебре с алмазной гранью.',
    images: ['/images/catalog/ring-04-1.jpg', '/images/catalog/ring-04-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-05',
    title: 'Кольцо Gilded Eve Classic Band',
    collectionSlug: 'gilded-eve',
    collectionName: 'Gilded Eve',
    category: 'rings',
    metal: 'Красное золото 585',
    gem: 'Без вставки',
    price: 58400,
    sizes: ['16', '17', '18', '19'],
    description: 'Гладкий полированный профиль с мягкой внутренней посадкой Comfort Fit.',
    images: ['/images/catalog/ring-05-1.jpg', '/images/catalog/ring-05-2.jpg'],
    isNew: true
  },

  // --- СЕРЬГИ (earrings) ---
  {
    _id: 'prod-06',
    title: 'Серьги Winter Solstice Studs',
    collectionSlug: 'winter-solstice',
    collectionName: 'Winter Solstice',
    category: 'earrings',
    metal: 'Белое золото 585',
    gem: 'Бриллианты',
    price: 136000,
    sizes: ['16', '17', '18', '19'],
    description: 'Классические пусеты с винтовым замком и двумя солитерами по 0.15 карат.',
    images: ['/images/catalog/earrings-01-1.webp', '/images/catalog/earrings-01-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-07',
    title: 'Серьги Gilded Eve Ruby Drops',
    collectionSlug: 'gilded-eve',
    collectionName: 'Gilded Eve',
    category: 'earrings',
    metal: 'Красное золото 585',
    gem: 'Рубин и бриллианты',
    price: 174000,
    sizes: ['16', '17', '18', '19'],
    description: 'Английский замок и подвижные подвески с природными рубинами грушевидной огранки.',
    images: ['/images/catalog/earrings-02-1.jpg', '/images/catalog/earrings-02-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-08',
    title: 'Серьги Midnight Frost Pearl',
    collectionSlug: 'midnight-frost',
    collectionName: 'Midnight Frost',
    category: 'earrings',
    metal: 'Белое золото 585',
    gem: 'Жемчуг и фианиты',
    price: 69500,
    sizes: ['16', '17', '18', '19'],
    description: 'Морской культивированный жемчуг в сочетании с дорожкой сверкающих вставок.',
    images: ['/images/catalog/earrings-03-1.jpg', '/images/catalog/earrings-03-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-09',
    title: 'Серьги Crystal Bell Hoops',
    collectionSlug: 'crystal-bell',
    collectionName: 'Crystal Bell',
    category: 'earrings',
    metal: 'Жёлтое золото 585',
    gem: 'Фианиты',
    price: 64200,
    sizes: ['16', '17', '18', '19'],
    description: 'Серьги-конго среднего диаметра с инкрустацией по внешней дуге.',
    images: ['/images/catalog/earrings-04-1.jpg', '/images/catalog/earrings-04-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-10',
    title: 'Серьги Midnight Frost Amethyst',
    collectionSlug: 'midnight-frost',
    collectionName: 'Midnight Frost',
    category: 'earrings',
    metal: 'Белое золото 595',
    gem: 'Аметист',
    price: 21800,
    sizes: ['16', '17', '18', '19'],
    description: 'Насыщенные фиолетовые аметисты огранки «овал» в тонкой серебряной оправе.',
    images: ['/images/catalog/earrings-05-1.jpg', '/images/catalog/earrings-05-2.jpg'],
    isNew: true
  },

  // --- КОЛЬЕ И ПОДВЕСКИ (necklaces) ---
  {
    _id: 'prod-11',
    title: 'Колье Crystal Bell Pendant',
    collectionSlug: 'crystal-bell',
    collectionName: 'Crystal Bell',
    category: 'necklaces',
    metal: 'Белое золото 585',
    gem: 'Бриллиант',
    price: 126000,
    sizes: ['16', '17', '18', '19'],
    description: 'Тонкая якорная цепь с интегрированной подвеской с подвижным бриллиантом.',
    images: ['/images/catalog/necklace-01-1.jpg', '/images/catalog/necklace-01-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-12',
    title: 'Подвеска Winter Solstice Star',
    collectionSlug: 'winter-solstice',
    collectionName: 'Winter Solstice',
    category: 'necklaces',
    metal: 'Красное золото 585',
    gem: 'Сапфир',
    price: 79400,
    sizes: ['16', '17', '18', '19'],
    description: 'Зимняя звезда со вставкой из синего сапфира в центре композиции.',
    images: ['/images/catalog/necklace-02-1.jpg', '/images/catalog/necklace-02-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-13',
    title: 'Колье Gilded Eve Medallion',
    collectionSlug: 'gilded-eve',
    collectionName: 'Gilded Eve',
    category: 'necklaces',
    metal: 'Жёлтое золото 585',
    gem: 'Перламутр и бриллиант',
    price: 118000,
    sizes: ['16', '17', '18', '19'],
    description: 'Двусторонний медальон с белым перламутром и бриллиантовым акцентом.',
    images: ['/images/catalog/necklace-03-1.jpg', '/images/catalog/necklace-03-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-14',
    title: 'Подвеска Midnight Frost Garnet',
    collectionSlug: 'midnight-frost',
    collectionName: 'Midnight Frost',
    category: 'necklaces',
    metal: 'Красное золото 585',
    gem: 'Гранат',
    price: 53900,
    sizes: ['16', '17', '18', '19'],
    description: 'Глубокий винный гранат огранки «капля» в классической золотой оправе.',
    images: ['/images/catalog/necklace-04-1.jpg', '/images/catalog/necklace-04-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-15',
    title: 'Колье Crystal Bell Choker',
    collectionSlug: 'crystal-bell',
    collectionName: 'Crystal Bell',
    category: 'necklaces',
    metal: 'Серебро 925',
    gem: 'Фианиты',
    price: 19500,
    sizes: ['16', '17', '18', '19'],
    description: 'Минималистичное колье-нить с пятью мерцающими фианитами на равном расстоянии.',
    images: ['/images/catalog/necklace-05-1.jpg', '/images/catalog/necklace-05-2.jpg'],
    isNew: true
  },

  // --- БРАСЛЕТЫ (bracelets) ---
  {
    _id: 'prod-16',
    title: 'Браслет Gilded Eve Tennis',
    collectionSlug: 'gilded-eve',
    collectionName: 'Gilded Eve',
    category: 'bracelets',
    metal: 'Жёлтое золото 585',
    gem: 'Бриллианты',
    price: 245000,
    sizes: ['16', '17', '18', '19'],
    description: 'Гибкий теннисный браслет с непрерывной дорожкой бриллиантов и скрытым замком.',
    images: ['/images/catalog/bracelet-01-1.jpg', '/images/catalog/bracelet-01-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-17',
    title: 'Браслет Winter Solstice Bangle',
    collectionSlug: 'winter-solstice',
    collectionName: 'Winter Solstice',
    category: 'bracelets',
    metal: 'Белое золото 585',
    gem: 'Бриллианты',
    price: 198000,
    sizes: ['16', '17', '18', '19'],
    description: 'Жёсткий овальный браслет с инкрустацией верхней дуги и защёлкой-фиксатором.',
    images: ['/images/catalog/bracelet-02-1.jpg', '/images/catalog/bracelet-02-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-18',
    title: 'Браслет Midnight Frost Chain',
    collectionSlug: 'midnight-frost',
    collectionName: 'Midnight Frost',
    category: 'bracelets',
    metal: 'Красное золото 585',
    gem: 'Без вставки',
    price: 67800,
    sizes: ['16', '17', '18', '19'],
    description: 'Плетение «сингапур» с алмазной гранью, создающей мягкие переливы при движении.',
    images: ['/images/catalog/bracelet-03-1.jpg', '/images/catalog/bracelet-03-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-19',
    title: 'Браслет Crystal Bell Topaz Line',
    collectionSlug: 'crystal-bell',
    collectionName: 'Crystal Bell',
    category: 'bracelets',
    metal: 'Серебро 925',
    gem: 'Топаз и фианиты',
    price: 31400,
    sizes: ['16', '17', '18', '19'],
    description: 'Тонкий цепной браслет с тремя голубыми топазами и регулируемой длиной.',
    images: ['/images/catalog/bracelet-04-1.jpg', '/images/catalog/bracelet-04-2.jpg'],
    isNew: true
  },
  {
    _id: 'prod-20',
    title: 'Браслет Gilded Eve Emerald Charm',
    collectionSlug: 'gilded-eve',
    collectionName: 'Gilded Eve',
    category: 'bracelets',
    metal: 'Жёлтое золото 585',
    gem: 'Изумруд и бриллиант',
    price: 112000,
    sizes: ['16', '17', '18', '19'],
    description: 'Двойная золотая цепь с миниатюрной подвеской-шармом из изумруда.',
    images: ['/images/catalog/bracelet-05-1.jpg', '/images/catalog/bracelet-05-2.jpg'],
    isNew: true
  }
];

export const DANCING_STONES_PRODUCTS = [
  {
    _id: 'dance-01',
    title: 'Колье Kinetic Light Solitaire',
    collectionSlug: 'kinetic-light',
    collectionName: 'Kinetic Light',
    category: 'necklaces',
    metal: 'Белое золото 585',
    gem: 'Подвижный бриллиант 0.18 ct',
    price: 164000,
    sizes: ['40', '42', '45'],
    description: 'Центральный бриллиант закреплён на двух микроштифтах внутри каплевидной оправы и непрерывно мерцает при каждом движении.',
    images: ['/images/catalog/necklace01-1.webp', '/images/catalog/necklace01-2.jpg'],
    gemAnchor: { x: '50%', y: '56%' },
    isDancing: true
  },
{
    _id: 'dance-02',
    title: 'Серьги Floating Halo Sapphire',
    collectionSlug: 'floating-halo',
    collectionName: 'Floating Halo',
    category: 'earrings',
    metal: 'Белое золото 585',
    gem: 'Подвижный сапфир и бриллианты',
    price: 192000,
    sizes: ['16', '17'],
    description: 'Синие сапфиры в свободном подвесе внутри бриллиантового ореола улавливают малейшее движение головы.',
    images: ['/images/catalog/earring-12.webp', '/images/catalog/earring-12.1.jpg'],
    gemAnchor: { x: '50%', y: '58%' },
    isDancing: true
  },
  {
    _id: 'dance-03',
    title: 'Кольцо Stellar Drop Emerald',
    collectionSlug: 'stellar-drop',
    collectionName: 'Stellar Drop',
    category: 'rings',
    metal: 'Жёлтое золото 585',
    gem: 'Подвижный бриллиант',
    price: 148500,
    sizes: ['16', '17', '18', '19'],
    description: 'Открытая архитектура каста позволяет изумруду мягко вибрировать и отражать свет под любым углом.',
    images: ['/images/catalog/ring03-1.webp', '/images/catalog/ring03-2.jpg'],
    gemAnchor: { x: '50%', y: '48%' },
    isDancing: true
  },
  {
    _id: 'dance-04',
    title: 'Браслет Kinetic Light Drop',
    collectionSlug: 'kinetic-light',
    collectionName: 'Kinetic Light',
    category: 'bracelets',
    metal: 'Красное золото 585',
    gem: 'Подвижный рубин',
    price: 135000,
    sizes: ['16', '17', '18'],
    description: 'Центральный медальон на тонкой цепи с парящим рубином огранки «круг».',
    images: ['/images/catalog/ring04-1.webp', '/images/catalog/ring04-2.jpg'],
    gemAnchor: { x: '50%', y: '52%' },
    isDancing: true
  }
];

export const ALL_NEW_COLLECTION_PRODUCTS = [
  ...FALLBACK_NEW_COLLECTION,
  ...DANCING_STONES_PRODUCTS
];