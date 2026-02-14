import { Router } from 'express';
import prisma from '../db';
import { AuthRequest } from '../types';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get sites assigned to current user with today's workforce status
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let sites;
    
    if (req.user!.role === 'ADMIN') {
      sites = await prisma.site.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      });
    } else {
      sites = await prisma.site.findMany({
        where: {
          isActive: true,
          users: {
            some: { userId: req.user!.id },
          },
        },
        orderBy: { name: 'asc' },
      });
    }

    // Check workforce status for each site
    const sitesWithStatus = await Promise.all(
      sites.map(async (site) => {
        const workforce = await prisma.dailyWorkforce.findFirst({
          where: {
            siteId: site.id,
            date: today,
          },
        });
        return {
          ...site,
          hasWorkforceToday: !!workforce,
        };
      })
    );

    res.json(sitesWithStatus);
  } catch (error) {
    next(error);
  }
});

// Get single site details
router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    
    const site = await prisma.site.findUnique({
      where: { id },
    });

    if (!site) {
      return res.status(404).json({ error: 'الموقع غير موجود' });
    }

    res.json(site);
  } catch (error) {
    next(error);
  }
});

export default router;
