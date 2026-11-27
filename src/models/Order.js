import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  metal: { type: String, default: '' },
  gem: { type: String, default: '' },
  price: { type: Number, required: true },
  status: { type: String, enum: ['Ожидает оплаты', 'Собирается на складе', 'В пути', 'Доставлен'], default: 'Ожидает оплаты' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  paymentReference: { type: String, default: '' },
  receiptEmailSentAt: { type: Date, default: null },
  customerEmail: { type: String, trim: true, default: '' },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    title: { type: String, required: true },
    metal: { type: String, default: '' },
    gem: { type: String, default: '' },
    size: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    image: { type: String, default: '' },
  }],
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
