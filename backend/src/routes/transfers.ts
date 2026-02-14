import { Router } from 'express';
import prisma from '../db';
import { AuthRequest } from '../types';
import { authenticate } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Get incoming transfers (PENDING status only)
router.get('/incoming', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { siteId } = req.query;

    if (!siteId) {
      throw createError('الموقع مطلوب', 400);
    }

    const transfers = await prisma.toolTransfer.findMany({
      where: {
        toSiteId: siteId as string,
        status: 'PENDING',
      },
      include: {
        fromSite: true,
        items: {
          include: { tool: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(transfers);
  } catch (error) {
    next(error);
  }
});

// Get outgoing transfers
router.get('/outgoing', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { siteId } = req.query;

    if (!siteId) {
      throw createError('الموقع مطلوب', 400);
    }

    const transfers = await prisma.toolTransfer.findMany({
      where: {
        fromSiteId: siteId as string,
      },
      include: {
        toSite: true,
        items: {
          include: { tool: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    res.json(transfers);
  } catch (error) {
    next(error);
  }
});

// Create transfer
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { fromSiteId, toSiteId, items } = req.body;

    if (!fromSiteId || !toSiteId || !items || items.length === 0) {
      throw createError('البيانات غير مكتملة', 400);
    }

    if (fromSiteId === toSiteId) {
      throw createError('لا يمكن التحويل لنفس الموقع', 400);
    }

    // Validate stock
    for (const item of items) {
      const stock = await prisma.siteTool.findUnique({
        where: {
          siteId_toolId: {
            siteId: fromSiteId,
            toolId: item.toolId,
          },
        },
      });

      if (!stock || stock.quantity < item.quantity) {
        throw createError('الكمية غير متوفرة', 400);
      }
    }

    // Create transfer and deduct from source
    const transfer = await prisma.$transaction(async (tx) => {
      const newTransfer = await tx.toolTransfer.create({
        data: {
          fromSiteId,
          toSiteId,
          createdBy: req.user!.id,
          items: {
            create: items.map((item: { toolId: string; quantity: number }) => ({
              toolId: item.toolId,
              quantity: item.quantity,
            })),
          },
        },
        include: {
          items: { include: { tool: true } },
          toSite: true,
        },
      });

      // Deduct from source site
      for (const item of items) {
        await tx.siteTool.update({
          where: {
            siteId_toolId: {
              siteId: fromSiteId,
              toolId: item.toolId,
            },
          },
          data: {
            quantity: { decrement: item.quantity },
          },
        });
      }

      return newTransfer;
    });

    res.status(201).json(transfer);
  } catch (error) {
    next(error);
  }
});

// Receive transfer
router.post('/:id/receive', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const transfer = await prisma.toolTransfer.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!transfer) {
      throw createError('التحويل غير موجود', 404);
    }

    if (transfer.status === 'RECEIVED') {
      throw createError('تم الاستلام مسبقاً', 400);
    }

    // Update transfer and add to destination
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.toolTransfer.update({
        where: { id },
        data: {
          status: 'RECEIVED',
          receivedBy: req.user!.id,
          receivedAt: new Date(),
        },
      });

      // Add to destination site
      for (const item of transfer.items) {
        await tx.siteTool.upsert({
          where: {
            siteId_toolId: {
              siteId: transfer.toSiteId,
              toolId: item.toolId,
            },
          },
          update: {
            quantity: { increment: item.quantity },
          },
          create: {
            siteId: transfer.toSiteId,
            toolId: item.toolId,
            quantity: item.quantity,
            status: 'OK',
          },
        });
      }

      return updated;
    });

    res.json({ message: 'تم الاستلام', transfer: result });
  } catch (error) {
    next(error);
  }
});

export default router;
