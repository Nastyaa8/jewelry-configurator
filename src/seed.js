import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import { ALL_NEW_COLLECTION_PRODUCTS, FALLBACK_NEW_COLLECTION } from '../client/src/data/newCollection.js';

dotenv.config();

const LOOKBOOK_ITEMS = [
  {
    slug: 'eclat-solitaire', sku: 'ADM-LB-001', title: 'Кольцо Éclat Solitaire', category: 'rings',
    collectionSlug: 'eclat', collectionName: 'Éclat', metal: 'Белое и розовое золото 585 · Бриллиант', gem: 'Бриллиант',
    price: 148000, sizes: ['16', '16.5', '17', '17.5', '18', '18.5', '19'],
    description: 'Центральный бриллиант в ореоле микропаве и утончённая раздвоенная шинка.',
    images: ['/lookbook/lookbook-2.webp'], isNew: true
  },
  {
    slug: 'lumiere-hoop', sku: 'ADM-LB-002', title: 'Серьги Lumière Hoop', category: 'earrings',
    collectionSlug: 'eclat', collectionName: 'Éclat', metal: 'Жёлтое золото 585', gem: 'Без вставок',
    price: 112000, sizes: [],
    description: 'Объёмные витые серьги-кольца с мягким светоотражением на каждый день.',
    images: ['https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80'], isNew: true
  },
  {
    slug: 'aura-pendant', sku: 'ADM-LB-003', title: 'Колье Aura Pendant', category: 'necklaces',
    collectionSlug: 'eclat', collectionName: 'Éclat', metal: 'Белое золото 585', gem: 'Бриллиант',
    price: 96000, sizes: ['40', '42', '45'],
    description: 'Изящный кулон на тонкой цепочке, который красиво ложится в ключичную линию.',
    images: ['https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=80'], isNew: true
  }
];

const PRODUCTS = [
  ...FALLBACK_NEW_COLLECTION.map(({ _id, ...product }) => ({
    ...product,
    slug: product.collectionSlug ? `${product.collectionSlug}-${product.category}-${product.title.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '-')}` : product.title.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '-'),
    sku: `ADM-${String(product.title).normalize('NFKD').replace(/[^a-zA-Z0-9]+/g, '').toUpperCase().slice(-12)}`
  })),
  ...ALL_NEW_COLLECTION_PRODUCTS.filter(product => product.isDancing).map(({ _id, ...product }) => product),
  ...LOOKBOOK_ITEMS
];

async function syncProducts() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI не задан');
  await mongoose.connect(process.env.MONGO_URI);
  try {
    for (const item of PRODUCTS) {
      const { slug, sku, ...fields } = item;
      await Product.updateOne(
        { slug },
        { $set: { ...fields, slug, sku } },
        { upsert: true, runValidators: true, setDefaultsOnInsert: true }
      );
    }

    console.log(`Синхронизировано товаров: ${PRODUCTS.length} (включая ${LOOKBOOK_ITEMS.length} товаров lookbook)`);
  } catch (err) {
    console.error('Ошибка синхронизации товаров:', err);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
}

syncProducts();
