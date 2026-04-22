import express from 'express';
import { body, param } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { AIService } from '../services/aiService';

const router = express.Router();
const prisma = new PrismaClient();

// 获取合同列表
router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { projectId, status, search } = req.query;
  const userId = req.user!.id;

  const where: any = {};

  if (projectId) {
    where.projectId = projectId;
  } else {
    // 只能查看自己有权限的项目中的合同
    where.project = {
      OR: [
        { createdById: userId },
        { members: { some: { userId } } }
      ]
    };
  }

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { name: { contains: search as string, mode: 'insensitive' } },
      { code: { contains: search as string, mode: 'insensitive' } },
      { party: { contains: search as string, mode: 'insensitive' } }
    ];
  }

  const contracts = await prisma.contract.findMany({
    where,
    include: {
      project: {
        select: { id: true, name: true, code: true }
      },
      reviews: {
        orderBy: { createdAt: 'desc' },
        take: 1
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json({
    success: true,
    data: contracts
  });
}));

// 获取单个合同
router.get('/:id', authenticate, [
  param('id').isUUID()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;

  const contract = await prisma.contract.findFirst({
    where: {
      id,
      project: {
        OR: [
          { createdById: req.user!.id },
          { members: { some: { userId: req.user!.id } } }
        ]
      }
    },
    include: {
      project: {
        select: { id: true, name: true, code: true }
      },
      reviews: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!contract) {
    return res.status(404).json({
      success: false,
      error: { message: 'Contract not found', code: 'NOT_FOUND' }
    });
  }

  res.json({
    success: true,
    data: contract
  });
}));

// 创建合同
router.post('/', authenticate, [
  body('name').trim().notEmpty(),
  body('code').trim().notEmpty(),
  body('projectId').isUUID(),
  body('type').isIn(['CONSTRUCTION', 'PROCUREMENT', 'LABOR', 'DESIGN', 'SUPERVISION', 'OTHER']),
  body('party').trim().notEmpty(),
  body('amount').isDecimal(),
  body('signDate').isISO8601()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { name, code, projectId, type, party, amount, signDate, fileUrl, fileName } = req.body;

  // 检查项目权限
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      OR: [
        { createdById: req.user!.id },
        { members: { some: { userId: req.user!.id } } }
      ]
    }
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      error: { message: 'Project not found or no permission', code: 'NOT_FOUND' }
    });
  }

  // 检查合同代码是否已存在
  const existingContract = await prisma.contract.findUnique({
    where: { code }
  });

  if (existingContract) {
    return res.status(409).json({
      success: false,
      error: { message: 'Contract code already exists', code: 'CODE_EXISTS' }
    });
  }

  const contract = await prisma.contract.create({
    data: {
      name,
      code,
      projectId,
      type,
      party,
      amount: parseFloat(amount),
      signDate: new Date(signDate),
      fileUrl,
      fileName,
      status: 'DRAFT'
    },
    include: {
      project: {
        select: { id: true, name: true, code: true }
      }
    }
  });

  res.status(201).json({
    success: true,
    data: contract
  });
}));

// 更新合同
router.put('/:id', authenticate, [
  param('id').isUUID()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;
  const updates = req.body;

  // 检查权限
  const contract = await prisma.contract.findFirst({
    where: {
      id,
      project: {
        OR: [
          { createdById: req.user!.id },
          { members: { some: { userId: req.user!.id } } }
        ]
      }
    }
  });

  if (!contract) {
    return res.status(404).json({
      success: false,
      error: { message: 'Contract not found or no permission', code: 'NOT_FOUND' }
    });
  }

  const updatedContract = await prisma.contract.update({
    where: { id },
    data: {
      ...updates,
      amount: updates.amount ? parseFloat(updates.amount) : undefined,
      signDate: updates.signDate ? new Date(updates.signDate) : undefined
    },
    include: {
      project: {
        select: { id: true, name: true, code: true }
      }
    }
  });

  res.json({
    success: true,
    data: updatedContract
  });
}));

// 删除合同
router.delete('/:id', authenticate, [
  param('id').isUUID()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;

  // 检查权限
  const contract = await prisma.contract.findFirst({
    where: {
      id,
      project: {
        OR: [
          { createdById: req.user!.id },
          { members: { some: { userId: req.user!.id, role: 'MANAGER' } } }
        ]
      }
    }
  });

  if (!contract) {
    return res.status(404).json({
      success: false,
      error: { message: 'Contract not found or no permission', code: 'NOT_FOUND' }
    });
  }

  await prisma.contract.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Contract deleted successfully'
  });
}));

// AI审核合同
router.post('/:id/review', authenticate, [
  param('id').isUUID()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;
  const { contractContent } = req.body;

  // 检查权限
  const contract = await prisma.contract.findFirst({
    where: {
      id,
      project: {
        OR: [
          { createdById: req.user!.id },
          { members: { some: { userId: req.user!.id } } }
        ]
      }
    }
  });

  if (!contract) {
    return res.status(404).json({
      success: false,
      error: { message: 'Contract not found or no permission', code: 'NOT_FOUND' }
    });
  }

  // 检查用户订阅额度
  // TODO: 实现用量检查

  // 调用AI审核
  const content = contractContent || `合同名称: ${contract.name}\n合同金额: ${contract.amount}\n签约方: ${contract.party}`;
  
  const aiResult = await AIService.reviewContract(content, {
    userId: req.user!.id,
    type: 'CONTRACT_REVIEW',
    content
  });

  if (!aiResult.success) {
    return res.status(500).json({
      success: false,
      error: { message: aiResult.error || 'AI审核失败', code: 'AI_ERROR' }
    });
  }

  // 保存审核结果
  const review = await prisma.contractReview.create({
    data: {
      contractId: id,
      riskScore: aiResult.data.riskScore,
      riskLevel: aiResult.data.riskLevel,
      issues: aiResult.data.issues,
      suggestions: aiResult.data.suggestions,
      summary: aiResult.data.summary,
      status: 'COMPLETED',
      reviewedBy: 'AI',
      rawResponse: JSON.stringify(aiResult.data)
    }
  });

  // 更新合同状态
  await prisma.contract.update({
    where: { id },
    data: { status: 'PENDING' }
  });

  res.json({
    success: true,
    data: {
      review,
      aiResult: aiResult.data,
      tokensUsed: aiResult.tokensUsed
    }
  });
}));

// 获取审核结果
router.get('/:id/review-result', authenticate, [
  param('id').isUUID()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;

  const review = await prisma.contractReview.findFirst({
    where: { contractId: id },
    orderBy: { createdAt: 'desc' }
  });

  if (!review) {
    return res.status(404).json({
      success: false,
      error: { message: 'Review not found', code: 'NOT_FOUND' }
    });
  }

  res.json({
    success: true,
    data: review
  });
}));

// 人工审核（通过/驳回）
router.post('/:id/approve', authenticate, [
  param('id').isUUID(),
  body('action').isIn(['APPROVE', 'REJECT']),
  body('comment').optional().trim()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;
  const { action, comment } = req.body;

  // 检查权限（需要管理员权限）
  const contract = await prisma.contract.findFirst({
    where: {
      id,
      project: {
        OR: [
          { createdById: req.user!.id },
          { members: { some: { userId: req.user!.id, role: 'MANAGER' } } }
        ]
      }
    }
  });

  if (!contract) {
    return res.status(404).json({
      success: false,
      error: { message: 'Contract not found or no permission', code: 'NOT_FOUND' }
    });
  }

  const newStatus = action === 'APPROVE' ? 'APPROVED' : 'REJECTED';

  const updatedContract = await prisma.contract.update({
    where: { id },
    data: { status: newStatus }
  });

  res.json({
    success: true,
    data: updatedContract
  });
}));

export { router as contractRouter };
