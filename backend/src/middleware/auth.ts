import { Response, NextFunction } from 'express';
import prisma from '../db';
import { AuthRequest } from '../types';
import { createError } from './errorHandler';

export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const sessionId = req.cookies?.session_id;
    
    if (!sessionId) {
      throw createError('غير مصرح', 401);
    }

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await prisma.session.delete({ where: { id: sessionId } });
      }
      res.clearCookie('session_id');
      throw createError('انتهت الجلسة', 401);
    }

    req.user = {
      id: session.user.id,
      username: session.user.username,
      role: session.user.role,
    };
    req.sessionId = sessionId;

    next();
  } catch (error) {
    next(error);
  }
}

export function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ error: 'صلاحيات غير كافية' });
  }
  next();
}
