import express from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Collection from '../models/Collection.js';
import User from '../models/User.js';
import MailSettings from '../models/MailSettings.js';
import { requireActiveUser, requireAdmin, requireAuth } from '../middleware/auth.js';
import { resetMailTransporter } from '../services/emailService.js';

const router = express.Router();
const ORDER_STATUSES = ['Ожидает оплаты', 'Собирается на складе', 'В пути', 'Доставлен'];

function toSlug(value) {
  return (
    String(value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9а-яё]+/gi, '-')
      .replace(/^-+|-+$/g, '') || `collection-${Date.now()}`
  );
}

router.use(requireAuth, requireActiveUser, requireAdmin);

router.get('/me', (req, res) =>
  res.json({ success: true, data: { id: req.user.id, role: req.user.role } })
);

router.get('/mail-settings', async (req, res) => {
  try {
    const settings = await MailSettings.findOne({ key: 'default' }).lean();
    return res.json({
      success: true,
      data: {
        host: settings?.host || process.env.SMTP_HOST || '',
        port: settings?.port || Number(process.env.SMTP_PORT || 587),
        secure:
          typeof settings?.secure === 'boolean'
            ? settings.secure
            : String(process.env.SMTP_SECURE || '').toLowerCase() === 'true',
        user: settings?.user || process.env.SMTP_USER || '',
        from: settings?.from || process.env.MAIL_FROM || '',
        hasPassword: Boolean(settings?.pass || process.env.SMTP_PASS),
      },
    });
  } catch (error) {
    console.error('Failed to load mail settings:', error);
    return res.status(500).json({ success: false, message: 'Ошибка загрузки настроек почты' });
  }
});

router.put('/mail-settings', async (req, res) => {
  try {
    const { host, port, secure, user, pass, from } = req.body || {};
    const existing = await MailSettings.findOne({ key: 'default' }).lean();

    const nextPass =
      typeof pass === 'string' && pass.trim() ? pass.replace(/\s+/g, '') : existing?.pass || '';

    const updated = await MailSettings.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          key: 'default',
          host: typeof host === 'string' ? host.trim() : existing?.host || '',
          port: Number(port) > 0 ? Number(port) : existing?.port || 587,
          secure: Boolean(secure),
          user: typeof user === 'string' ? user.trim() : existing?.user || '',
          pass: nextPass,
          from: typeof from === 'string' ? from.trim() : existing?.from || '',
        },
      },
      { upsert: true, returnDocument: 'after', runValidators: true }
    ).lean();

    resetMailTransporter();

    return res.json({
      success: true,
      data: {
        host: updated.host,
        port: updated.port,
        secure: updated.secure,
        user: updated.user,
        from: updated.from,
        hasPassword: Boolean(updated.pass),
      },
    });
  } catch (error) {
    console.error('Failed to save mail settings:', error);
    return res.status(500).json({ success: false, message: 'Ошибка сохранения настроек почты' });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email phone address')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: orders });
  } catch (error) {
    console.error('Admin order list failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить заказы' });
  }
});

router.get('/orders/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Некорректный ID заказа' });
  }
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name email phone address')
      .lean();
    if (!order) return res.status(404).json({ success: false, message: 'Заказ не найден' });
    return res.json({ success: true, data: order });
  } catch (error) {
    console.error('Admin order lookup failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить заказ' });
  }
});

router.post('/orders/bulk', async (req, res) => {
  const { ids, action, status } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 200) {
    return res
      .status(400)
      .json({ success: false, message: 'Выберите заказы для массового действия' });
  }
  const validIds = ids.filter(id => mongoose.isValidObjectId(id));
  if (validIds.length === 0) {
    return res.status(400).json({ success: false, message: 'Некорректные ID заказов' });
  }

  try {
    if (action === 'delete') {
      const result = await Order.deleteMany({ _id: { $in: validIds } });
      return res.json({ success: true, deletedCount: result.deletedCount });
    }

    if (action === 'mark-paid') {
      const ordersToPay = await Order.find({ _id: { $in: validIds } });
      for (const order of ordersToPay) {
        order.paymentStatus = 'paid';
        if (!order.paymentReference) order.paymentReference = `ADMIN-${Date.now()}`;
        if (order.status === 'Ожидает оплаты') order.status = 'Собирается на складе';
        await order.save();
      }
      return res.json({ success: true, updatedCount: ordersToPay.length });
    }

    if (action === 'status') {
      if (!ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: 'Некорректный статус' });
      }
      const filter =
        status === 'Ожидает оплаты'
          ? { _id: { $in: validIds } }
          : { _id: { $in: validIds }, paymentStatus: 'paid' };
      const result = await Order.updateMany(filter, { $set: { status } });
      return res.json({
        success: true,
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
      });
    }

    return res.status(400).json({ success: false, message: 'Неизвестное действие' });
  } catch (error) {
    console.error('Admin orders bulk action failed:', error);
    return res
      .status(500)
      .json({ success: false, message: 'Не удалось выполнить массовое действие' });
  }
});

router.post('/products/bulk-delete', async (req, res) => {
  const { ids } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 200) {
    return res.status(400).json({ success: false, message: 'Выберите товары для удаления' });
  }
  const validIds = ids.filter(id => mongoose.isValidObjectId(id));
  try {
    const result = await Product.deleteMany({ _id: { $in: validIds } });
    return res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    console.error('Admin products bulk delete failed:', error);
    return res
      .status(500)
      .json({ success: false, message: 'Не удалось удалить выбранные товары' });
  }
});

router.post('/products/bulk-update', async (req, res) => {
  const { ids, category, pricePercent } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 200) {
    return res.status(400).json({ success: false, message: 'Выберите товары для обновления' });
  }
  const validIds = ids.filter(id => mongoose.isValidObjectId(id));
  if (validIds.length === 0) {
    return res.status(400).json({ success: false, message: 'Некорректные ID товаров' });
  }

  try {
    const hasCategory = typeof category === 'string' && category.trim().length > 0;
    const pct = Number(pricePercent);
    const hasPriceChange = Number.isFinite(pct) && pct !== 0;

    if (!hasCategory && !hasPriceChange) {
      return res
        .status(400)
        .json({ success: false, message: 'Укажите новую категорию или изменение цены в %' });
    }

    if (hasCategory && !hasPriceChange) {
      const result = await Product.updateMany(
        { _id: { $in: validIds } },
        { $set: { category: category.trim() } }
      );
      return res.json({ success: true, modifiedCount: result.modifiedCount });
    }

    const targets = await Product.find({ _id: { $in: validIds } });
    let modifiedCount = 0;
    for (const prod of targets) {
      if (hasCategory) prod.category = category.trim();
      if (hasPriceChange) {
        const nextPrice = Math.max(0, Math.round(Number(prod.price || 0) * (1 + pct / 100)));
        prod.price = nextPrice;
      }
      await prod.save();
      modifiedCount += 1;
    }

    return res.json({ success: true, modifiedCount });
  } catch (error) {
    console.error('Admin products bulk update failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось обновить товары' });
  }
});

router.get('/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).lean();
    return res.json({ success: true, data: products });
  } catch (error) {
    console.error('Admin product list failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить товары' });
  }
});

// Коллекции
router.get('/collections', async (req, res) => {
  try {
    const collections = await Collection.find()
      .populate({
        path: 'productIds',
        select: 'title price metal gem images collectionSlug collectionName isDancing',
        match: { $or: [{ isDancing: true }, { collectionSlug: { $ne: 'moving-diamond' } }] },
      })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: collections });
  } catch (error) {
    console.error('Admin collection list failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить коллекции' });
  }
});

router.get('/collections/count', async (req, res) => {
  try {
    const count = await Collection.countDocuments();
    return res.json({ success: true, data: { count } });
  } catch (error) {
    console.error('Admin collection count failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось получить количество коллекций' });
  }
});

router.post('/collections', async (req, res) => {
  const { title, slug, subtitle, description, coverImage, productIds, isFeatured } = req.body || {};
  if (!title?.trim()) {
    return res.status(400).json({ success: false, message: 'Укажите название коллекции' });
  }
  const normalizedSlug = toSlug(slug || title);
  const cleanProductIds = Array.isArray(productIds)
    ? [...new Set(productIds.map(String).filter(id => mongoose.isValidObjectId(id)))]
    : [];
  if (Array.isArray(productIds) && cleanProductIds.length !== new Set(productIds.map(String)).size) {
    return res.status(400).json({ success: false, message: 'Список товаров содержит некорректные ID' });
  }
  if (normalizedSlug === 'moving-diamond' && !Array.isArray(productIds)) {
    return res.status(400).json({ success: false, message: 'Для moving-diamond необходимо явно передать список товаров с isDancing: true' });
  }

  try {
    const existing = await Collection.findOne({ slug: normalizedSlug }).lean();
    if (existing) {
      return res
        .status(400)
        .json({ success: false, message: 'Коллекция с таким slug уже существует' });
    }

    if (normalizedSlug !== 'moving-diamond' && cleanProductIds.length) {
      const ownershipConflict = await Product.exists({
        _id: { $in: cleanProductIds },
        collectionSlug: { $ne: '' },
      });
      if (ownershipConflict) {
        return res.status(409).json({ success: false, message: 'Некоторые товары уже привязаны к другой коллекции. Сначала отвяжите их.' });
      }
    }

    const requestedProducts = await Product.find({ _id: { $in: cleanProductIds } }).select('_id isDancing').lean();
    if (requestedProducts.length !== cleanProductIds.length) {
      return res.status(400).json({ success: false, message: 'Один или несколько выбранных товаров не найдены' });
    }
    if (normalizedSlug === 'moving-diamond' && requestedProducts.some(product => !product.isDancing)) {
      return res.status(400).json({ success: false, message: 'В коллекцию «Подвижный бриллиант» можно добавить только товары с isDancing: true' });
    }

    let created;
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        [created] = await Collection.create([{
          title: title.trim(),
          slug: normalizedSlug,
          subtitle: typeof subtitle === 'string' ? subtitle.trim() : '',
          description: typeof description === 'string' ? description.trim() : '',
          coverImage: typeof coverImage === 'string' ? coverImage.trim() : '',
          productIds: cleanProductIds,
          isFeatured: Boolean(isFeatured),
        }], { session });
        await Product.updateMany(
          { _id: { $in: cleanProductIds } },
          { $set: { collectionSlug: normalizedSlug, collectionName: created.title } },
          { session }
        );
      });
    } finally {
      await session.endSession();
    }

    const populated = await Collection.findById(created._id)
      .populate({
        path: 'productIds',
        select: 'title price metal gem images collectionSlug collectionName isDancing',
        match: { $or: [{ isDancing: true }, { collectionSlug: { $ne: 'moving-diamond' } }] },
      })
      .lean();

    return res.status(201).json({ success: true, data: populated });
  } catch (error) {
    console.error('Admin collection create failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось создать коллекцию' });
  }
});

router.patch('/collections/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Некорректный ID коллекции' });
  }
  const { title, slug, subtitle, description, coverImage, productIds, isFeatured } = req.body || {};
  const update = {};

  if (typeof title === 'string') {
    if (!title.trim()) {
      return res.status(400).json({ success: false, message: 'Название не может быть пустым' });
    }
    update.title = title.trim();
  }
  if (typeof slug === 'string' && slug.trim()) {
    update.slug = toSlug(slug);
  }
  if (typeof subtitle === 'string') update.subtitle = subtitle.trim();
  if (typeof description === 'string') update.description = description.trim();
  if (typeof coverImage === 'string') update.coverImage = coverImage.trim();
  if (typeof isFeatured === 'boolean') update.isFeatured = isFeatured;
  if (Array.isArray(productIds)) {
    update.productIds = [...new Set(productIds.map(String).filter(id => mongoose.isValidObjectId(id)))];
    if (update.productIds.length !== new Set(productIds.map(String)).size) {
      return res.status(400).json({ success: false, message: 'Список товаров содержит некорректные ID' });
    }
  }
  if (typeof slug === 'string' && toSlug(slug) === 'moving-diamond' && !Array.isArray(productIds)) {
    return res.status(400).json({ success: false, message: 'Для moving-diamond необходимо явно передать список товаров с isDancing: true' });
  }

  try {
    const session = await mongoose.startSession();
    let updated;
    try {
      await session.withTransaction(async () => {
        const collection = await Collection.findById(req.params.id).session(session);
        if (!collection) return;
        const previousSlug = collection.slug;
        const nextSlug = update.slug || previousSlug;
        const nextTitle = update.title || collection.title;
        const nextProductIds = Array.isArray(update.productIds)
          ? update.productIds.map(String)
          : collection.productIds.map(String);
        const requestedProducts = await Product.find({ _id: { $in: nextProductIds } })
          .select('_id isDancing')
          .session(session)
          .lean();
        if (requestedProducts.length !== nextProductIds.length) {
          const error = new Error('Один или несколько выбранных товаров не найдены');
          error.status = 400;
          throw error;
        }
        if (nextSlug === 'moving-diamond' && !Array.isArray(update.productIds)) {
          const error = new Error('Для moving-diamond необходимо явно передать список товаров с isDancing: true');
          error.status = 400;
          throw error;
        }
        if (nextSlug === 'moving-diamond' && requestedProducts.some(product => !product.isDancing)) {
          const error = new Error('В коллекцию «Подвижный бриллиант» можно добавить только товары с isDancing: true');
          error.status = 400;
          throw error;
        }
        const newlySelectedIds = nextProductIds.filter(id => !collection.productIds.some(currentId => String(currentId) === id));
        if (newlySelectedIds.length) {
          const ownershipConflict = await Product.exists({
            _id: { $in: newlySelectedIds },
            collectionSlug: { $nin: ['', previousSlug] },
          }).session(session);
          if (ownershipConflict) {
            const error = new Error('Некоторые товары уже привязаны к другой коллекции. Сначала отвяжите их.');
            error.status = 409;
            throw error;
          }
        }

        if (update.title !== undefined) collection.title = update.title;
        if (update.slug !== undefined) collection.slug = update.slug;
        if (update.subtitle !== undefined) collection.subtitle = update.subtitle;
        if (update.description !== undefined) collection.description = update.description;
        if (update.coverImage !== undefined) collection.coverImage = update.coverImage;
        if (update.isFeatured !== undefined) collection.isFeatured = update.isFeatured;
        if (nextSlug === 'moving-diamond') {
          const dancingIds = requestedProducts
            .filter(product => product.isDancing)
            .map(product => String(product._id));
          collection.productIds = dancingIds;
        } else if (Array.isArray(update.productIds)) {
          collection.productIds = update.productIds;
        }
        await collection.save({ session });

        if (Array.isArray(update.productIds) || update.slug || update.title) {
          const removedIds = collection.productIds
            .map(id => String(id))
            .filter(id => !nextProductIds.includes(id));
          await Product.updateMany(
            { _id: { $in: removedIds }, collectionSlug: previousSlug },
            { $set: { collectionSlug: '', collectionName: '' } },
            { session }
          );
          await Product.updateMany(
            { _id: { $in: nextProductIds } },
            { $set: { collectionSlug: nextSlug, collectionName: nextTitle } },
            { session }
          );
        }
        updated = collection._id;
      });
    } finally {
      await session.endSession();
    }
    if (!updated) return res.status(404).json({ success: false, message: 'Коллекция не найдена' });
    const populated = await Collection.findById(updated)
      .populate({
        path: 'productIds',
        select: 'title price metal gem images collectionSlug collectionName isDancing',
        match: { $or: [{ isDancing: true }, { collectionSlug: { $ne: 'moving-diamond' } }] },
      })
      .lean();
    return res.json({ success: true, data: populated });
  } catch (error) {
    console.error('Admin collection update failed:', error);
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'Коллекция с таким slug уже существует' });
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    return res.status(500).json({ success: false, message: 'Не удалось обновить коллекцию' });
  }
});

router.delete('/collections/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Некорректный ID коллекции' });
  }
  try {
    const session = await mongoose.startSession();
    let deleted;
    try {
      await session.withTransaction(async () => {
        deleted = await Collection.findByIdAndDelete(req.params.id, { session }).lean();
        if (!deleted) return;
        await Product.updateMany(
          { collectionSlug: deleted.slug },
          { $set: { collectionSlug: '', collectionName: '' } },
          { session }
        );
      });
    } finally {
      await session.endSession();
    }
    if (!deleted) return res.status(404).json({ success: false, message: 'Коллекция не найдена' });
    return res.json({ success: true, id: String(deleted._id) });
  } catch (error) {
    console.error('Admin collection delete failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось удалить коллекцию' });
  }
});

router.patch('/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!mongoose.isValidObjectId(req.params.id) || !ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ success: false, message: 'Некорректный заказ или статус' });
  }
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Заказ не найден' });
    if (order.paymentStatus !== 'paid' && status !== 'Ожидает оплаты') {
      return res
        .status(409)
        .json({ success: false, message: 'Нельзя менять статус доставки до подтверждения оплаты' });
    }
    order.status = status;
    await order.save();
    return res.json({ success: true, data: order });
  } catch (error) {
    console.error('Admin order status update failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось обновить статус заказа' });
  }
});

router.get('/customers', async (req, res) => {
  try {
    const customers = await User.find()
      .select('name email phone address role isBlocked createdAt')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: customers });
  } catch (error) {
    console.error('Admin customer list failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось загрузить клиентов' });
  }
});

router.patch('/orders/:id/mark-paid', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Некорректный ID заказа' });
  }
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Заказ не найден' });

    order.paymentStatus = 'paid';
    if (!order.paymentReference) {
      order.paymentReference = `ADMIN-${Date.now()}`;
    }
    if (order.status === 'Ожидает оплаты') {
      order.status = 'Собирается на складе';
    }
    await order.save();
    return res.json({ success: true, data: order });
  } catch (error) {
    console.error('Admin order mark-paid failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось подтвердить оплату' });
  }
});

router.delete('/orders/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Некорректный ID заказа' });
  }
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ success: false, message: 'Заказ не найден' });
    return res.json({ success: true, id: String(deleted._id) });
  } catch (error) {
    console.error('Admin order delete failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось удалить заказ' });
  }
});

router.delete('/products/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Некорректный ID товара' });
  }
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ success: false, message: 'Товар не найден' });
    return res.json({ success: true, id: String(deleted._id) });
  } catch (error) {
    console.error('Admin product delete failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось удалить товар' });
  }
});

router.patch('/customers/:id', async (req, res) => {
  const { role, isBlocked } = req.body || {};
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ success: false, message: 'Некорректный ID пользователя' });
  if (!['user', 'admin'].includes(role) && typeof isBlocked !== 'boolean') {
    return res
      .status(400)
      .json({ success: false, message: 'Укажите новую роль или состояние блокировки' });
  }
  if (String(req.user.id) === req.params.id && (role === 'user' || isBlocked === true)) {
    return res.status(400).json({
      success: false,
      message: 'Нельзя снять собственную роль администратора или заблокировать свой аккаунт',
    });
  }
  const update = {};
  if (['user', 'admin'].includes(role)) update.role = role;
  if (typeof isBlocked === 'boolean') update.isBlocked = isBlocked;
  try {
    if (role === 'user') {
      const target = await User.findById(req.params.id).select('role').lean();
      if (
        target?.role === 'admin' &&
        (await User.countDocuments({ role: 'admin', isBlocked: false })) <= 1
      ) {
        return res
          .status(409)
          .json({ success: false, message: 'Нельзя снять роль с последнего активного администратора' });
      }
    }
    if (isBlocked === true && role !== 'admin') {
      const target = await User.findById(req.params.id).select('role isBlocked').lean();
      if (
        target?.role === 'admin' &&
        !target.isBlocked &&
        (await User.countDocuments({ role: 'admin', isBlocked: false })) <= 1
      ) {
        return res.status(409).json({
          success: false,
          message: 'Нельзя заблокировать последнего активного администратора',
        });
      }
    }
    const customer = await User.findByIdAndUpdate(req.params.id, update, {
      returnDocument: 'after',
      runValidators: true,
    })
      .select('email role isBlocked createdAt')
      .lean();
    if (!customer) return res.status(404).json({ success: false, message: 'Пользователь не найден' });
    return res.json({ success: true, data: customer });
  } catch (error) {
    console.error('Admin customer update failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось обновить пользователя' });
  }
});

router.delete('/customers/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ success: false, message: 'Некорректный ID пользователя' });
  if (String(req.user.id) === req.params.id)
    return res.status(400).json({ success: false, message: 'Нельзя удалить собственный аккаунт' });
  try {
    const customer = await User.findById(req.params.id).select('_id role').lean();
    if (!customer) return res.status(404).json({ success: false, message: 'Пользователь не найден' });
    if (
      customer.role === 'admin' &&
      (await User.countDocuments({ role: 'admin', isBlocked: false })) <= 1
    ) {
      return res
        .status(409)
        .json({ success: false, message: 'Нельзя удалить последнего активного администратора' });
    }
    await User.deleteOne({ _id: customer._id });
    return res.json({ success: true, id: String(customer._id) });
  } catch (error) {
    console.error('Admin customer delete failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось удалить пользователя' });
  }
});

router.post('/products', async (req, res) => {
  const { title, category, price, metal, gem, description, images } = req.body;
  const normalizedImages = Array.isArray(images) ? images : [];
  if (
    !title?.trim() ||
    !category?.trim() ||
    !metal?.trim() ||
    !gem?.trim() ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0
  ) {
    return res.status(400).json({
      success: false,
      message: 'Заполните название, категорию, металл, камень и корректную цену',
    });
  }
  if (
    normalizedImages.length > 12 ||
    normalizedImages.some(url => typeof url !== 'string' || !/^https?:\/\//i.test(url.trim()))
  ) {
    return res.status(400).json({
      success: false,
      message: 'Укажите не более 12 корректных HTTP(S) ссылок на фотографии',
    });
  }
  const imageUrls = normalizedImages.map(url => url.trim());
  if (imageUrls.some(url => url.length > 2048)) {
    return res
      .status(400)
      .json({ success: false, message: 'Ссылка на изображение слишком длинная' });
  }
  try {
    const product = await Product.create({
      title: title.trim(),
      category: category.trim(),
      price: Number(price),
      metal: metal.trim(),
      gem: gem.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      images: imageUrls,
    });
    return res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error('Admin product creation failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось создать товар' });
  }
});

router.patch('/products/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Некорректный ID товара' });
  }
  const allowed = ['title', 'category', 'price', 'metal', 'gem', 'description', 'images'];
  const update = Object.fromEntries(
    Object.entries(req.body || {}).filter(([key]) => allowed.includes(key))
  );
  if ('title' in update && (typeof update.title !== 'string' || !update.title.trim()))
    return res.status(400).json({ success: false, message: 'Некорректное название товара' });
  if ('category' in update && (typeof update.category !== 'string' || !update.category.trim()))
    return res.status(400).json({ success: false, message: 'Некорректная категория' });
  if ('price' in update && (!Number.isFinite(Number(update.price)) || Number(update.price) < 0))
    return res.status(400).json({ success: false, message: 'Некорректная цена' });
  if (
    'images' in update &&
    (!Array.isArray(update.images) ||
      update.images.length > 12 ||
      update.images.some(
        url => typeof url !== 'string' || !/^https?:\/\//i.test(url.trim()) || url.trim().length > 2048
      ))
  ) {
    return res
      .status(400)
      .json({ success: false, message: 'Некорректный список ссылок на изображения' });
  }
  try {
    if (typeof update.title === 'string') update.title = update.title.trim();
    if (typeof update.category === 'string') update.category = update.category.trim();
    if ('price' in update) update.price = Number(update.price);
    if ('images' in update) update.images = update.images.map(url => url.trim());
    for (const key of ['metal', 'gem', 'description'])
      if (typeof update[key] === 'string') update[key] = update[key].trim();
    const product = await Product.findByIdAndUpdate(req.params.id, update, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!product) return res.status(404).json({ success: false, message: 'Товар не найден' });
    return res.json({ success: true, data: product });
  } catch (error) {
    console.error('Admin product update failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось обновить товар' });
  }
});

export default router;
