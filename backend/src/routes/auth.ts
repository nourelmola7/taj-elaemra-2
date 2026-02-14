import { Router, Response, NextFunction } from 'express';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import prisma from '../db';
import { AuthRequest } from '../types';
import { authenticate } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Rate limit login attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'محاولات كثيرة، حاول لاحقاً' },
});

// Login with username + PIN
router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { username, pin } = req.body;
    
    if (!username || !pin) {
      throw createError('اسم المستخدم ورمز PIN مطلوبان', 400);
    }
    
    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      throw createError('رمز PIN يجب أن يكون 4 أرقام', 400);
    }

    const user = await prisma.user.findUnique({ where: { username } });
    
    if (!user || !user.isActive) {
      throw createError('بيانات غير صحيحة', 401);
    }

    // Check if account is locked
    if (user.lockedUntil && new Date() < user.lockedUntil) {
      throw createError('الحساب مقفل، حاول لاحقاً', 423);
    }

    const validPin = await bcrypt.compare(pin, user.pinHash);
    
    if (!validPin) {
      const attempts = user.failedAttempts + 1;
      let lockUntil = null;
      
      if (attempts >= 5) {
        const lockMinutes = Math.min(60, 5 * Math.pow(2, attempts - 5));
        lockUntil = new Date(Date.now() + lockMinutes * 60 * 1000);
      }
      
      await prisma.user.update({
        where: { id: user.id },
        data: { failedAttempts: attempts, lockedUntil: lockUntil },
      });
      
      throw createError('بيانات غير صحيحة', 401);
    }

    // Reset failed attempts on success
    await prisma.user.update({
      where: { id: user.id },
      data: { failedAttempts: 0, lockedUntil: null },
    });

    // Create session
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    res.cookie('session_id', session.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.json({
      user: { id: user.id, username: user.username, role: user.role },
    });
  } catch (error) {
    next(error);
  }
});

// Logout
router.post('/logout', authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (req.sessionId) {
      await prisma.session.delete({ where: { id: req.sessionId } });
    }
    res.clearCookie('session_id');
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// Get current user
router.get('/me', authenticate, async (req: AuthRequest, res) => {
  const session = await prisma.session.findUnique({
    where: { id: req.sessionId },
  });
  res.json({
    user: req.user,
    activeSiteId: session?.activeSiteId,
  });
});

// Set active site for session
router.post('/set-site', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { siteId } = req.body;
    
    // Check if user has access to this site
    const userSite = await prisma.userSite.findFirst({
      where: { userId: req.user!.id, siteId },
    });
    
    if (!userSite && req.user!.role !== 'ADMIN') {
      throw createError('لا يمكنك الوصول لهذا الموقع', 403);
    }

    await prisma.session.update({
      where: { id: req.sessionId },
      data: { activeSiteId: siteId },
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
