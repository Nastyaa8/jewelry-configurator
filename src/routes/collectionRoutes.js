import express from 'express';
import Collection from '../models/Collection.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const collections = await Collection.find()
      .populate({
        path: 'productIds',
        select: 'title category price metal gem images description isDancing',
        match: { $or: [{ isDancing: true }, { collectionSlug: { $ne: 'moving-diamond' } }] },
      })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: collections });
  } catch (error) {
    console.error('Public collections fetch failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить коллекции' });
  }
});

export default router;
