import { Router } from 'express';
import prisma from '../db';
import { AuthRequest } from '../types';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// Get dashboard KPIs (Admin only)
router.get('/kpis', authenticate, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const [
      activeSites,
      todayWorkforce,
      sitesWithWorkforce,
      recentTransfers,
      pendingTransfers,
    ] = await Promise.all([
      prisma.site.count({ where: { isActive: true } }),
      prisma.dailyWorkforce.findMany({ where: { date: today } }),
      prisma.dailyWorkforce.count({ where: { date: today } }),
      prisma.toolTransfer.count({ where: { createdAt: { gte: weekAgo } } }),
      prisma.toolTransfer.count({ where: { status: 'PENDING' } }),
    ]);

    const todayWorkers = todayWorkforce.reduce((sum, e) => sum + e.workersCount, 0);
    const todayCraftsmen = todayWorkforce.reduce((sum, e) => sum + e.craftsmenCount, 0);

    res.json({
      activeSites,
      todayWorkers,
      todayCraftsmen,
      sitesWithWorkforce,
      sitesWithoutWorkforce: activeSites - sitesWithWorkforce,
      recentTransfers,
      pendingTransfers,
    });
  } catch (error) {
    next(error);
  }
});

// Get workforce report (Admin only)
router.get('/workforce', authenticate, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const { startDate, endDate, siteId } = req.query;
    
    const where: any = {};
    
    if (startDate) {
      where.date = { gte: new Date(startDate as string) };
    }
    if (endDate) {
      where.date = { ...where.date, lte: new Date(endDate as string) };
    }
    if (siteId) {
      where.siteId = siteId;
    }

    const entries = await prisma.dailyWorkforce.findMany({
      where,
      include: { site: true },
      orderBy: { date: 'desc' },
      take: 100,
    });

    res.json(entries);
  } catch (error) {
    next(error);
  }
});

// Get stock report (Admin only)
router.get('/stock', authenticate, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const sites = await prisma.site.findMany({
      where: { isActive: true },
      include: {
        siteTools: {
          include: { tool: true },
          orderBy: { tool: { name: 'asc' } },
        },
      },
    });

    const report = sites.map((site) => ({
      site: { id: site.id, name: site.name },
      items: site.siteTools.map((st) => ({
        tool: st.tool,
        quantity: st.quantity,
        status: st.status,
      })),
    }));

    res.json(report);
  } catch (error) {
    next(error);
  }
});

// Get transfer history (Admin only)
router.get('/transfers', authenticate, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const { status } = req.query;

    const transfers = await prisma.toolTransfer.findMany({
      where: status ? { status: status as string } : undefined,
      include: {
        fromSite: true,
        toSite: true,
        items: { include: { tool: true } },
        creator: { select: { username: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    res.json(transfers);
  } catch (error) {
    next(error);
  }
});

export default router;
