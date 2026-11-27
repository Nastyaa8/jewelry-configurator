import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true }, // например: 'rings', 'earrings', 'necklaces'
  price: { type: Number, required: true },
  metal: { type: String, required: true },
  gem: { type: String, required: true },
  description: { type: String },
  images: { type: [String], default: [] },
  imageBg: { type: String } // обратная совместимость для старых карточек
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
