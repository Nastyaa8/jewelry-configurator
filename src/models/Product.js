import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
  sku: { type: String, trim: true, sparse: true, unique: true },
  category: { type: String, required: true }, // например: 'rings', 'earrings', 'necklaces', 'bracelets'
  collectionSlug: { type: String, default: '' },
  collectionName: { type: String, default: '' },
  price: { type: Number, required: true },
  metal: { type: String, required: true },
  gem: { type: String, required: true },
  description: { type: String, default: '' },
  images: { type: [String], default: [] },
  imageBg: { type: String }, // обратная совместимость для старых карточек
  sizes: { type: [String], default: ['16', '17', '18', '19'] },
  isNew: { type: Boolean, default: false },
  isDancing: { type: Boolean, default: false },
  gemAnchor: {
    x: { type: String, default: '50%' },
    y: { type: String, default: '50%' }
  }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
