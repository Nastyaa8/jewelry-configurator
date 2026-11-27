import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token || !process.env.JWT_SECRET) {
    return res.status(401).json({ success: false, message: 'Требуется авторизация' });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    if (!req.user?.id) return res.status(401).json({ success: false, message: 'Сессия недействительна или истекла' });
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Сессия недействительна или истекла' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Недостаточно прав' });
  }
  return next();
}

export async function requireActiveUser(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('isBlocked role').lean();
    if (!user || user.isBlocked) return res.status(401).json({ success: false, message: 'Аккаунт недоступен' });
    req.user.role = user.role;
    return next();
  } catch (error) {
    console.error('Active user check failed:', error);
    return res.status(500).json({ success: false, message: 'Не удалось проверить аккаунт' });
  }
}
