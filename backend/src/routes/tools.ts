import { Router } from 'express';
import prisma from '../db';
import { AuthRequest } from '../types';
import { authenticate } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Get all tools
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { search } = req.query;
    
    const tools = await prisma.tool.findMany({
      where: search ? {
        name: { contains: search as string },
      } : undefined,
      orderBy: { name: 'asc' },
    });

    res.json(tools);
  } catch (error) {
    next(error);
  }
});

// Get site's tool stock
router.get('/stock', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { siteId } = req.query;

    if (!siteId) {
      throw createError('الموقع مطلوب', 400);
    }

    const stock = await prisma.siteTool.findMany({
      where: { siteId: siteId as string },
      include: {
        tool: true,
      },
      orderBy: { tool: { name: 'asc' } },
    });

    res.json(stock);
  } catch (error) {
    next(error);
  }
});

export default router;
