import express from 'express';
import { calculatePrice } from '../controllers/pricingController.js';

const router = express.Router();

// Мы используем POST, так как клиент будет отправлять нам данные (конфигурацию кольца)
router.post('/calculate', calculatePrice);

export default router;