import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from './models/Product.js';

dotenv.config();



const NEW_COLLECTION_ITEMS = [
  {
    title: 'Кольцо Winter Solstice Solitaire',
    collectionSlug: 'winter-solstice',
    collectionName: 'Winter Solstice',
    category: 'rings',
    metal: 'Белое золото 585',
    gem: 'Бриллиант',
    price: 154000,
    sizes: ['16', '17', '18', '19'],
    description: 'Лаконичная шинка и чистый свет бриллианта из коллекции Winter Solstice к зимнему празднику.',
    images: ['/images/catalog/ring.jpg'],
    isNew: true,
  },
  {
    title: 'Браслет Winter Solstice Frost',
    collectionSlug: 'winter-solstice',
    collectionName: 'Winter Solstice',
    category: 'bracelets',
    metal: 'Платина 950',
    gem: 'Аквамарин',
    price: 168000,
    sizes: ['16', '17', '18'],
    description: 'Платиновый браслет с прозрачным аквамарином и ледяным блеском граней.',
    images: WHITE_BG_IMAGES.bracelets,
    isNew: true,
  },
  {
    title: 'Серьги Midnight Frost Drop',
    collectionSlug: 'midnight-frost',
    collectionName: 'Midnight Frost',
    category: 'earrings',
    metal: 'Белое золото 750',
    gem: 'Сапфир',
    price: 142000,
    description: 'Выразительные подвесные серьги с глубокими сапфирами для новогоднего вечера.',
    images: WHITE_BG_IMAGES.earrings,
    isNew: true,
  },
  {
    title: 'Кольцо Midnight Frost Halo',
    collectionSlug: 'midnight-frost',
    collectionName: 'Midnight Frost',
    category: 'rings',
    metal: 'Родированное серебро 925',
    gem: 'Топаз London',
    price: 68000,
    sizes: ['16', '17', '18', '19'],
    description: 'Насыщенный лондон-топаз в оправе из родированного серебра для полуночных торжеств.',
    images: WHITE_BG_IMAGES.rings,
    isNew: true,
  },
  {
    title: 'Колье Midnight Frost Noir',
    collectionSlug: 'midnight-frost',
    collectionName: 'Midnight Frost',
    category: 'necklaces',
    metal: 'Белое золото 585',
    gem: 'Оникс',
    price: 97000,
    description: 'Графичный чёрный оникс в тонкой оправе из белого золота с контрастным блеском.',
    images: WHITE_BG_IMAGES.necklaces,
    isNew: true,
  },
  {
    title: 'Колье Gilded Eve Ribbon',
    collectionSlug: 'gilded-eve',
    collectionName: 'Gilded Eve',
    category: 'necklaces',
    metal: 'Желтое золото 585',
    gem: 'Цитрин',
    price: 92000,
    description: 'Тёплое сияние жёлтого золота и солнечного цитрина из коллекции Gilded Eve.',
    images: WHITE_BG_IMAGES.necklaces,
    isNew: true,
  },
  {
    title: 'Серьги Gilded Eve Glow',
    collectionSlug: 'gilded-eve',
    collectionName: 'Gilded Eve',
    category: 'earrings',
    metal: 'Розовое золото 585',
    gem: 'Морганит',
    price: 104000,
    description: 'Нежный морганит в обрамлении розового золота с мягким праздничным оттенком.',
    images: WHITE_BG_IMAGES.earrings,
    isNew: true,
  },
  {
    title: 'Кольцо Gilded Eve Garnet',
    collectionSlug: 'gilded-eve',
    collectionName: 'Gilded Eve',
    category: 'rings',
    metal: 'Желтое золото 750',
    gem: 'Гранат',
    price: 136000,
    sizes: ['16', '17', '18', '19'],
    description: 'Глубокий винный гранат в оправе из золота 750 пробы для тёплых зимних образов.',
    images: WHITE_BG_IMAGES.rings,
    isNew: true,
  },
  {
    title: 'Подвеска Crystal Bell Chime',
    collectionSlug: 'crystal-bell',
    collectionName: 'Crystal Bell',
    category: 'necklaces',
    metal: 'Серебро 925',
    gem: 'Горный хрусталь',
    price: 54000,
    description: 'Прозрачный горный хрусталь и серебро 925 пробы — лёгкость и чистота зимнего света.',
    images: WHITE_BG_IMAGES.necklaces,
    isNew: true,
  },
  {
    title: 'Браслет Crystal Bell Snowfall',
    collectionSlug: 'crystal-bell',
    collectionName: 'Crystal Bell',
    category: 'bracelets',
    metal: 'Розовое золото 750',
    gem: 'Жемчуг',
    price: 121000,
    sizes: ['16', '17', '18'],
    description: 'Благородный жемчуг и розовое золото 750 пробы для праздничных встреч и подарков.',
    images: WHITE_BG_IMAGES.bracelets,
    isNew: true,
  },
  {
    title: 'Серьги Crystal Bell Emerald',
    collectionSlug: 'crystal-bell',
    collectionName: 'Crystal Bell',
    category: 'earrings',
    metal: 'Белое золото 585',
    gem: 'Изумруд',
    price: 164000,
    description: 'Изумрудные акценты в белом золоте с деликатной огранкой для торжественных выходов.',
    images: WHITE_BG_IMAGES.earrings,
    isNew: true,
  },
  {
    title: 'Кольцо Winter Solstice Ruby',
    collectionSlug: 'winter-solstice',
    collectionName: 'Winter Solstice',
    category: 'rings',
    metal: 'Розовое золото 585',
    gem: 'Рубин',
    price: 149000,
    sizes: ['16', '17', '18', '19'],
    description: 'Яркий рубин в лаконичной оправе из розового золота — акцентная модель зимней линейки.',
    images: WHITE_BG_IMAGES.rings,
    isNew: true,
  },
  {
    title: 'Браслет Gilded Eve Chrysolite',
    collectionSlug: 'gilded-eve',
    collectionName: 'Gilded Eve',
    category: 'bracelets',
    metal: 'Желтое золото 585',
    gem: 'Хризолит',
    price: 102000,
    sizes: ['16', '17', '18'],
    description: 'Свежий оливковый перелив хризолита в оправе из тёплого жёлтого золота.',
    images: WHITE_BG_IMAGES.bracelets,
    isNew: true,
  },
  {
    title: 'Кольцо Midnight Frost Amethyst',
    collectionSlug: 'midnight-frost',
    collectionName: 'Midnight Frost',
    category: 'rings',
    metal: 'Серебро 925',
    gem: 'Аметист',
    price: 73000,
    sizes: ['16', '17', '18', '19'],
    description: 'Глубокий сиреневый аметист и лаконичная форма из серебра 925 пробы.',
    images: WHITE_BG_IMAGES.rings,
    isNew: true,
  },
  {
    title: 'Кольцо Crystal Bell Tourmaline',
    collectionSlug: 'crystal-bell',
    collectionName: 'Crystal Bell',
    category: 'rings',
    metal: 'Белое золото 750',
    gem: 'Турмалин',
    price: 138000,
    sizes: ['16', '17', '18', '19'],
    description: 'Турмалин с мягким переливом в оправе из белого золота 750 пробы.',
    images: WHITE_BG_IMAGES.rings,
    isNew: true,
  },
  {
    title: 'Серьги Winter Solstice Pearl',
    collectionSlug: 'winter-solstice',
    collectionName: 'Winter Solstice',
    category: 'earrings',
    metal: 'Платина 950',
    gem: 'Перламутр',
    price: 115000,
    description: 'Перламутровое сияние в платиновой оправе с чистотой зимнего утра.',
    images: WHITE_BG_IMAGES.earrings,
    isNew: true,
  },
];

async function seedNewCollection() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('Не задан MONGO_URI в окружении или .env');
  }

  await mongoose.connect(mongoUri);
  console.log('✅ Подключено к MongoDB');

  // Удаляем старые записи новой коллекции перед добавлением актуальных
  const deleted = await Product.deleteMany({ isNew: true });
  console.log(`🗑 Удалено старых позиций новой коллекции: ${deleted.deletedCount}`);

  // Вставляем новые товары — MongoDB сама сгенерирует валидные ObjectId
  const inserted = await Product.insertMany(NEW_COLLECTION_ITEMS);
  inserted.forEach((doc) => {
    console.log(`✔ ${doc.title} -> ${doc._id}`);
  });

  await mongoose.disconnect();
  console.log(`✅ Готово! В базу добавлено ${inserted.length} товаров с валидными ObjectId.`);
}

seedNewCollection().catch((err) => {
  console.error('❌ Ошибка сидирования:', err);
  process.exit(1);
});