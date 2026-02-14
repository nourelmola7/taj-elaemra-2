import { Router } from 'express';
import prisma from '../db';
import { AuthRequest } from '../types';
import { authenticate } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Get today's workforce entry for a site
router.get('/today', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { siteId } = req.query;
    
    if (!siteId) {
      throw createError('الموقع مطلوب', 400);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const entry = await prisma.dailyWorkforce.findFirst({
      where: {
        siteId: siteId as string,
        date: today,
      },
    });

    res.json(entry);
  } catch (error) {
    next(error);
  }
});

// Create workforce entry (only once per site per day)
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { siteId, workersCount, craftsmenCount } = req.body;

    if (!siteId) {
      throw createError('الموقع مطلوب', 400);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if entry already exists
    const existing = await prisma.dailyWorkforce.findFirst({
      where: {
        siteId,
        date: today,
      },
    });

    if (existing) {
      throw createError('تم التسجيل مسبقاً اليوم', 400);
    }

    const entry = await prisma.dailyWorkforce.create({
      data: {
        siteId,
        date: today,
        workersCount: workersCount || 0,
        craftsmenCount: craftsmenCount || 0,
        createdBy: req.user!.id,
      },
    });

    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
});

// Update existing workforce entry (same day only)
router.put('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { workersCount, craftsmenCount } = req.body;

    const existing = await prisma.dailyWorkforce.findUnique({
      where: { id },
    });

    if (!existing) {
      throw createError('السجل غير موجود', 404);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (existing.date.getTime() !== today.getTime()) {
      throw createError('لا يمكن تعديل سجلات الأيام السابقة', 400);
    }

    const entry = await prisma.dailyWorkforce.update({
      where: { id },
      data: {
        workersCount: workersCount ?? existing.workersCount,
        craftsmenCount: craftsmenCount ?? existing.craftsmenCount,
      },
    });

    res.json(entry);
  } catch (error) {
    next(error);
  }
});

export default router;
