import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { PrismaClient } from '@prisma/client';
import { AIService } from '../services/aiService';

const router = express.Router();
const prisma = new PrismaClient();

// 获取结算列表
router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { projectId } = req.query;
  
  const where: any = {};
  if (projectId) {
    where.projectId = projectId;
  }

  const settlements = await prisma.settlement.findMany({
    where,
    include: {
      project: { select: { id: true, name: true } },
      reviews: { orderBy: { createdAt: 'desc' }, take: 1 }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json({ success: true, data: settlements });
}));

// 获取单个结算
router.get('/:id', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;
  
  const settlement = await prisma.settlement.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, name: true } },
      reviews: { orderBy: { createdAt: 'desc' } }
    }
  });

  if (!settlement) {
    return res.status(404).json({ success: false, error: { message: 'Settlement not found' } });
  }

  res.json({ success: true, data: settlement });
}));

// 创建结算
router.post('/', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { name, code, type, projectId, submittedAmount } = req.body;

  const settlement = await prisma.settlement.create({
    data: {
      name,
      code,
      type,
      projectId,
      submittedAmount: parseFloat(submittedAmount) || 0
    }
  });

  res.status(201).json({ success: true, data: settlement });
}));

// AI审核结算
router.post('/:id/review', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;
  const { content } = req.body;

  const settlement = await prisma.settlement.findUnique({
    where: { id }
  });

  if (!settlement) {
    return res.status(404).json({ success: false, error: { message: 'Settlement not found' } });
  }

  const result = await AIService.reviewSettlement(content, {
    userId: req.user!.id,
    type: 'SETTLEMENT_REVIEW',
    content
  });

  if (!result.success) {
    return res.status(500).json({ success: false, error: { message: result.error } });
  }

  // 保存审核结果
  const review = await prisma.settlementReview.create({
    data: {
      settlementId: id,
      overchargeItems: result.data.overchargeItems,
      duplicateItems: result.data.duplicateItems,
      unitPriceIssues: result.data.unitPriceIssues,
      reductionAmount: result.data.reductionAmount,
      reductionRate: result.data.reductionRate,
      summary: result.data.summary,
      status: 'COMPLETED'
    }
  });

  // 更新结算状态
  await prisma.settlement.update({
    where: { id },
    data: {
      status: 'REVIEWING',
      reviewedAmount: settlement.submittedAmount - (result.data.reductionAmount || 0),
      reductionAmount: result.data.reductionAmount || 0,
      reductionRate: result.data.reductionRate || 0
    }
  });

  res.json({ success: true, data: { review, aiResult: result.data } });
}));

export { router as settlementRouter };
