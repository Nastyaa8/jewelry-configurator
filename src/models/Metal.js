import mongoose from 'mongoose';

const metalSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true }, // Например: 'gold_585'
  title: { type: String, required: true },               // 'Золото 585°'
  metalType: { type: String, enum: ['gold', 'silver', 'platinum'], required: true },
  fineness: { type: Number, required: true },           // Множитель пробы: 0.585
  density: { type: Number, required: true },            // Плотность для расчета веса 3D-модели (г/см3)
  baseMarkupPercentage: { type: Number, default: 20 },  // Торговая наценка магазина (%)
});

export default mongoose.model('Metal', metalSchema);