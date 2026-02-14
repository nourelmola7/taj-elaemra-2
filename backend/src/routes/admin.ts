import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../db';
import { AuthRequest } from '../types';
import { authenticate, requireAdmin } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// ================================================
// USER MANAGEMENT
// ================================================

// Get all users
router.get('/users', async (req: AuthRequest, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        role: true,
        isActive: true,
        failedAttempts: true,
        lockedUntil: true,
        createdAt: true,
        updatedAt: true,
        sites: {
          include: { site: true }
        },
        _count: {
          select: {
            workforceEntries: true,
            createdTransfers: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
});

// Create new user
router.post('/users', async (req: AuthRequest, res, next) => {
  try {
    const { username, pin, role = 'SITE_MANAGER' } = req.body;

    if (!username || !pin) {
      throw createError('اسم المستخدم ورمز PIN مطلوبان', 400);
    }

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      throw createError('رمز PIN يجب أن يكون 4 أرقام', 400);
    }

    // Check if username exists
    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      throw createError('اسم المستخدم موجود مسبقاً', 400);
    }

    const pinHash = await bcrypt.hash(pin, 10);

    const user = await prisma.user.create({
      data: {
        username,
        pinHash,
        role: role === 'ADMIN' ? 'ADMIN' : 'SITE_MANAGER'
      },
      select: {
        id: true,
        username: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    });

    console.log(`[ADMIN] User created: ${username} by ${req.user?.username}`);
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
});

// Update user
router.put('/users/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { isActive, newPin, unlockAccount } = req.body;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw createError('المستخدم غير موجود', 404);
    }

    const updateData: Record<string, unknown> = {};

    if (typeof isActive === 'boolean') {
      updateData.isActive = isActive;
    }

    if (newPin) {
      if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
        throw createError('رمز PIN يجب أن يكون 4 أرقام', 400);
      }
      updateData.pinHash = await bcrypt.hash(newPin, 10);
    }

    if (unlockAccount) {
      updateData.failedAttempts = 0;
      updateData.lockedUntil = null;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        username: true,
        role: true,
        isActive: true,
        failedAttempts: true,
        lockedUntil: true
      }
    });

    console.log(`[ADMIN] User updated: ${user.username} by ${req.user?.username}`);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// Delete user (only if no historical data)
router.delete('/users/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            workforceEntries: true,
            createdTransfers: true,
            receivedTransfers: true
          }
        }
      }
    });

    if (!user) {
      throw createError('المستخدم غير موجود', 404);
    }

    const hasData = user._count.workforceEntries > 0 ||
      user._count.createdTransfers > 0 ||
      user._count.receivedTransfers > 0;

    if (hasData) {
      throw createError('لا يمكن حذف المستخدم - توجد بيانات مرتبطة. قم بتعطيل الحساب بدلاً من ذلك.', 400);
    }

    // Delete user's site assignments and sessions first
    await prisma.userSite.deleteMany({ where: { userId: id } });
    await prisma.session.deleteMany({ where: { userId: id } });
    await prisma.user.delete({ where: { id } });

    console.log(`[ADMIN] User deleted: ${user.username} by ${req.user?.username}`);
    res.json({ success: true, message: 'تم حذف المستخدم' });
  } catch (error) {
    next(error);
  }
});

// ================================================
// SITE MANAGEMENT
// ================================================

// Get all sites with stats
router.get('/sites', async (req: AuthRequest, res, next) => {
  try {
    const sites = await prisma.site.findMany({
      include: {
        users: {
          include: { user: { select: { id: true, username: true } } }
        },
        _count: {
          select: {
            workforceEntries: true,
            siteTools: true,
            outgoingTransfers: true,
            incomingTransfers: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(sites);
  } catch (error) {
    next(error);
  }
});

// Create new site
router.post('/sites', async (req: AuthRequest, res, next) => {
  try {
    const { name, color } = req.body;

    if (!name || name.trim().length === 0) {
      throw createError('اسم الموقع مطلوب', 400);
    }

    const site = await prisma.site.create({
      data: {
        name: name.trim(),
        color: color || '#f59e0b'
      }
    });

    console.log(`[ADMIN] Site created: ${name} by ${req.user?.username}`);
    res.status(201).json(site);
  } catch (error) {
    next(error);
  }
});

// Update site
router.put('/sites/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { name, color, isActive } = req.body;

    const site = await prisma.site.findUnique({ where: { id } });
    if (!site) {
      throw createError('الموقع غير موجود', 404);
    }

    const updateData: Record<string, unknown> = {};
    if (name) updateData.name = name.trim();
    if (color) updateData.color = color;
    if (typeof isActive === 'boolean') updateData.isActive = isActive;

    const updated = await prisma.site.update({
      where: { id },
      data: updateData
    });

    console.log(`[ADMIN] Site updated: ${site.name} by ${req.user?.username}`);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// ================================================
// USER-SITE ASSIGNMENT
// ================================================

// Get user's assigned sites
router.get('/users/:userId/sites', async (req: AuthRequest, res, next) => {
  try {
    const { userId } = req.params;

    const assignments = await prisma.userSite.findMany({
      where: { userId },
      include: { site: true }
    });

    res.json(assignments.map(a => a.site));
  } catch (error) {
    next(error);
  }
});

// Assign sites to user
router.put('/users/:userId/sites', async (req: AuthRequest, res, next) => {
  try {
    const { userId } = req.params;
    const { siteIds } = req.body;

    if (!Array.isArray(siteIds)) {
      throw createError('قائمة المواقع غير صحيحة', 400);
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw createError('المستخدم غير موجود', 404);
    }

    // Delete existing assignments
    await prisma.userSite.deleteMany({ where: { userId } });

    // Create new assignments
    if (siteIds.length > 0) {
      await prisma.userSite.createMany({
        data: siteIds.map((siteId: string) => ({ userId, siteId }))
      });
    }

    console.log(`[ADMIN] Sites assigned to ${user.username}: ${siteIds.length} sites by ${req.user?.username}`);
    res.json({ success: true, message: 'تم تحديث المواقع' });
  } catch (error) {
    next(error);
  }
});

// ================================================
// TOOLS INVENTORY MANAGEMENT
// ================================================

// Get all tools
router.get('/tools', async (req: AuthRequest, res, next) => {
  try {
    const tools = await prisma.tool.findMany({
      include: {
        siteTools: {
          include: { site: true }
        }
      },
      orderBy: { name: 'asc' }
    });
    res.json(tools);
  } catch (error) {
    next(error);
  }
});

// Create new tool
router.post('/tools', async (req: AuthRequest, res, next) => {
  try {
    const { name, hasQr = false } = req.body;

    if (!name || name.trim().length === 0) {
      throw createError('اسم الأداة مطلوب', 400);
    }

    const tool = await prisma.tool.create({
      data: { name: name.trim(), hasQr }
    });

    console.log(`[ADMIN] Tool created: ${name} by ${req.user?.username}`);
    res.status(201).json(tool);
  } catch (error) {
    next(error);
  }
});

// Update tool
router.put('/tools/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { name, hasQr, isActive } = req.body;

    const tool = await prisma.tool.findUnique({ where: { id } });
    if (!tool) {
      throw createError('الأداة غير موجودة', 404);
    }

    const updateData: Record<string, unknown> = {};
    if (name) updateData.name = name.trim();
    if (typeof hasQr === 'boolean') updateData.hasQr = hasQr;
    if (typeof isActive === 'boolean') updateData.isActive = isActive;

    const updated = await prisma.tool.update({
      where: { id },
      data: updateData
    });

    console.log(`[ADMIN] Tool updated: ${tool.name} by ${req.user?.username}`);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// Get site inventory
router.get('/sites/:siteId/inventory', async (req: AuthRequest, res, next) => {
  try {
    const { siteId } = req.params;

    const inventory = await prisma.siteTool.findMany({
      where: { siteId },
      include: { tool: true },
      orderBy: { tool: { name: 'asc' } }
    });

    res.json(inventory);
  } catch (error) {
    next(error);
  }
});

// Update site tool inventory
router.put('/sites/:siteId/inventory/:toolId', async (req: AuthRequest, res, next) => {
  try {
    const { siteId, toolId } = req.params;
    const { quantity, status } = req.body;

    const updateData: Record<string, unknown> = {};
    if (typeof quantity === 'number') {
      if (quantity < 0) {
        throw createError('الكمية لا يمكن أن تكون سالبة', 400);
      }
      updateData.quantity = quantity;
    }
    if (status && ['OK', 'MAINTENANCE'].includes(status)) {
      updateData.status = status;
    }

    const updated = await prisma.siteTool.upsert({
      where: { siteId_toolId: { siteId, toolId } },
      update: updateData,
      create: {
        siteId,
        toolId,
        quantity: quantity || 0,
        status: status || 'OK'
      },
      include: { tool: true, site: true }
    });

    console.log(`[ADMIN] Inventory updated: ${updated.tool.name} at ${updated.site.name} by ${req.user?.username}`);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// ================================================
// WORKFORCE REPORTS
// ================================================

// Get workforce data with filters
router.get('/reports/workforce', async (req: AuthRequest, res, next) => {
  try {
    const { siteId, dateFrom, dateTo, date } = req.query;

    const where: Record<string, unknown> = {};

    if (siteId) {
      where.siteId = siteId as string;
    }

    if (date) {
      // Single date filter
      const d = new Date(date as string);
      const nextDay = new Date(d);
      nextDay.setDate(nextDay.getDate() + 1);
      where.date = { gte: d, lt: nextDay };
    } else if (dateFrom || dateTo) {
      // Date range filter
      where.date = {};
      if (dateFrom) {
        (where.date as Record<string, Date>).gte = new Date(dateFrom as string);
      }
      if (dateTo) {
        const to = new Date(dateTo as string);
        to.setDate(to.getDate() + 1);
        (where.date as Record<string, Date>).lt = to;
      }
    }

    const workforce = await prisma.dailyWorkforce.findMany({
      where,
      include: {
        site: { select: { id: true, name: true, color: true } },
        creator: { select: { id: true, username: true } }
      },
      orderBy: [{ date: 'desc' }, { site: { name: 'asc' } }],
      take: 500
    });

    res.json(workforce);
  } catch (error) {
    next(error);
  }
});

// ================================================
// TRANSFER HISTORY
// ================================================

router.get('/reports/transfers', async (req: AuthRequest, res, next) => {
  try {
    const { siteId, status, dateFrom, dateTo } = req.query;

    const where: Record<string, unknown> = {};

    if (siteId) {
      where.OR = [
        { fromSiteId: siteId as string },
        { toSiteId: siteId as string }
      ];
    }

    if (status) {
      where.status = status as string;
    }

    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) {
        (where.createdAt as Record<string, Date>).gte = new Date(dateFrom as string);
      }
      if (dateTo) {
        const to = new Date(dateTo as string);
        to.setDate(to.getDate() + 1);
        (where.createdAt as Record<string, Date>).lt = to;
      }
    }

    const transfers = await prisma.toolTransfer.findMany({
      where,
      include: {
        fromSite: { select: { id: true, name: true } },
        toSite: { select: { id: true, name: true } },
        creator: { select: { username: true } },
        receiver: { select: { username: true } },
        items: { include: { tool: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 200
    });

    res.json(transfers);
  } catch (error) {
    next(error);
  }
});

export default router;
