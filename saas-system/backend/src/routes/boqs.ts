import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// 获取工程量清单列表
router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { projectId } = req.query;
  
  const where: any = {};
  if (projectId) {
    where.projectId = projectId;
  }

  const boqs = await prisma.bOQ.findMany({
    where,
    include: {
      project: { select: { id: true, name: true } },
      _count: { select: { items: true } }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json({ success: true, data: boqs });
}));

// 获取单个清单
router.get('/:id', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;
  
  const boq = await prisma.bOQ.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, name: true } },
      items: true,
      reviews: { orderBy: { createdAt: 'desc' } }
    }
  });

  if (!boq) {
    return res.status(404).json({ success: false, error: { message: 'BOQ not found' } });
  }

  res.json({ success: true, data: boq });
}));

// 创建清单
router.post('/', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { name, code, projectId, items } = req.body;

  const boq = await prisma.bOQ.create({
    data: {
      name,
      code,
      projectId,
      items: {
        create: items || []
      }
    },
    include: { items: true }
  });

  res.status(201).json({ success: true, data: boq });
}));

export { router as boqRouter };
