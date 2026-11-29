import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Collection from './models/Collection.js';
import Product from './models/Product.js';
import {
  FALLBACK_NEW_COLLECTION,
  DANCING_STONES_PRODUCTS,
} from '../client/src/data/newCollection.js';

dotenv.config();

const FALLBACK_DETAILS = {
  'winter-solstice': ['Winter Solstice', 'Зимнее сияние', 'Украшения, вдохновлённые чистотой зимнего света.'],
  'midnight-frost': ['Midnight Frost', 'Морозная полночь', 'Глубокие оттенки и сияние драгоценных камней.'],
  'gilded-eve': ['Gilded Eve', 'Золотой вечер', 'Тёплое золото и выразительные цветные камни.'],
  'crystal-bell': ['Crystal Bell', 'Хрустальный звон', 'Лёгкие украшения с прозрачным сиянием.'],
  'moving-diamond': ['Подвижный бриллиант', 'Свет в движении', 'Украшения с камнем, который оживает при каждом движении.'],
  'kinetic-light': ['Kinetic Light', 'Кинетический свет', 'Драгоценный свет в движении.'],
  'floating-halo': ['Floating Halo', 'Парящий ореол', 'Цветные камни в сияющем ореоле.'],
  'stellar-drop': ['Stellar Drop', 'Звёздная капля', 'Архитектурные силуэты и подвижное сияние.'],
};

const sourceProducts = [...FALLBACK_NEW_COLLECTION, ...DANCING_STONES_PRODUCTS];
const collectionSlugs = [...new Set(sourceProducts.map(product => product.collectionSlug).filter(Boolean))];
const COLLECTIONS = collectionSlugs.map(slug => {
  const [fallbackTitle, subtitle, description] = FALLBACK_DETAILS[slug] || [slug, '', ''];
  const source = sourceProducts.find(product => product.collectionSlug === slug);
  return {
    slug,
    title: source?.collectionName || fallbackTitle,
    subtitle,
    description,
    coverImage: source?.images?.[0] || '',
  };
});

async function seedCollections() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI не задан');
  await mongoose.connect(process.env.MONGO_URI);

  const summary = [];
  for (const data of COLLECTIONS) {
    const productFilter = { collectionSlug: data.slug };
    const matchingProducts = await Product.find(productFilter).select('_id').lean();
    const sourceIds = sourceProducts
      .filter(product => product.collectionSlug === data.slug && (data.slug !== 'moving-diamond' || product.isDancing))
      .map(product => product._id)
      .filter(id => mongoose.isValidObjectId(id));
    const ids = [...new Set([...matchingProducts.map(product => String(product._id)), ...sourceIds])];
    if (!ids.length) continue;

    const collection = await Collection.findOneAndUpdate(
      { slug: data.slug },
      { $set: { ...data, productIds: ids } },
      { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
    );

    await Product.updateMany(
      { _id: { $in: ids }, ...(data.slug === 'moving-diamond' ? { isDancing: true } : {}) },
      { $set: { collectionSlug: data.slug, collectionName: collection.title } }
    );
    summary.push({ slug: collection.slug, products: ids.length });
  }

  console.log('Коллекции синхронизированы:', JSON.stringify(summary));
}

seedCollections()
  .catch(error => {
    console.error('Ошибка seed коллекций:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
