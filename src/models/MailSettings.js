import mongoose from 'mongoose';

const mailSettingsSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: 'default' },
  host: { type: String, trim: true, default: '' },
  port: { type: Number, default: 587 },
  secure: { type: Boolean, default: false },
  user: { type: String, trim: true, default: '' },
  pass: { type: String, default: '' },
  from: { type: String, trim: true, default: '' },
}, { timestamps: true });

export default mongoose.model('MailSettings', mailSettingsSchema);