// routes/pricingRoutes.js
import express from 'express';
import { calculatePrice, getConfiguratorOptions } from '../controllers/pricingController.js';

const router = express.Router();

router.get('/options', getConfiguratorOptions);
router.post('/calculate', calculatePrice);

export default router;