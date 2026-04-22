import express from 'express';
import { body } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = express.Router();
const prisma = new PrismaClient();

// 套餐配置
const PLANS = {
  FREE: {
    name: '免费版',
    price: 0,
    projectLimit: 1,
    aiRequestLimit: 5,
    features: ['基础报表', '邮件支持']
  },
  PROFESSIONAL: {
    name: '专业版',
    priceMonthly: 299,
    priceYearly: 2990,
    projectLimit: 10,
    aiRequestLimit: 100,
    features: ['高级报表', '团队协作(5人)', '优先支持', 'API访问']
  },
  ENTERPRISE: {
    name: '企业版',
    priceMonthly: 999,
    priceYearly: 9990,
    projectLimit: -1, // 无限
    aiRequestLimit: -1, // 无限
    features: ['无限项目', '无限AI审核', '定制化服务', '专属客服', 'SLA保障']
  }
};

// 获取套餐列表
router.get('/plans', asyncHandler(async (req: express.Request, res: express.Response) => {
  res.json({
    success: true,
    data: PLANS
  });
}));

// 获取当前订阅
router.get('/current', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId: req.user!.id,
      status: 'ACTIVE'
    },
    orderBy: { createdAt: 'desc' }
  });

  // 获取用量统计
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const aiUsage = await prisma.aIRequest.count({
    where: {
      userId: req.user!.id,
      createdAt: { gte: thirtyDaysAgo },
      status: 'COMPLETED'
    }
  });

  const projectCount = await prisma.project.count({
    where: {
      OR: [
        { createdById: req.user!.id },
        { members: { some: { userId: req.user!.id } } }
      ]
    }
  });

  res.json({
    success: true,
    data: {
      subscription,
      usage: {
        projects: projectCount,
        aiRequests: aiUsage
      },
      limits: subscription ? PLANS[subscription.plan as keyof typeof PLANS] : PLANS.FREE
    }
  });
}));

// 订阅套餐
router.post('/subscribe', authenticate, [
  body('plan').isIn(['FREE', 'PROFESSIONAL', 'ENTERPRISE']),
  body('billingCycle').optional().isIn(['MONTHLY', 'YEARLY'])
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { plan, billingCycle = 'MONTHLY' } = req.body;

  const planConfig = PLANS[plan as keyof typeof PLANS];

  if (!planConfig) {
    return res.status(400).json({
      success: false,
      error: { message: 'Invalid plan', code: 'INVALID_PLAN' }
    });
  }

  // 取消现有订阅
  await prisma.subscription.updateMany({
    where: {
      userId: req.user!.id,
      status: 'ACTIVE'
    },
    data: { status: 'CANCELLED' }
  });

  // 计算价格
  const price = billingCycle === 'YEARLY' 
    ? (planConfig as any).priceYearly || planConfig.priceMonthly * 10
    : (planConfig as any).priceMonthly || planConfig.price;

  // 创建新订阅
  const subscription = await prisma.subscription.create({
    data: {
      userId: req.user!.id,
      plan: plan as any,
      price,
      billingCycle: billingCycle as any,
      projectLimit: planConfig.projectLimit,
      aiRequestLimit: planConfig.aiRequestLimit,
      startDate: new Date(),
      status: plan === 'FREE' ? 'ACTIVE' : 'PENDING' // 付费套餐需要支付
    }
  });

  // TODO: 如果是付费套餐，创建支付订单

  res.json({
    success: true,
    data: subscription
  });
}));

// 取消订阅
router.post('/cancel', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId: req.user!.id,
      status: 'ACTIVE'
    }
  });

  if (!subscription) {
    return res.status(404).json({
      success: false,
      error: { message: 'No active subscription found', code: 'NOT_FOUND' }
    });
  }

  await prisma.subscription.update({
    where: { id: subscription.id },
    data: { status: 'CANCELLED' }
  });

  res.json({
    success: true,
    message: 'Subscription cancelled successfully'
  });
}));

// 获取用量统计
router.get('/usage', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { startDate, endDate } = req.query;

  const where: any = {
    userId: req.user!.id
  };

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate as string);
    if (endDate) where.createdAt.lte = new Date(endDate as string);
  }

  const [projectCount, aiRequestCount, aiTokens] = await Promise.all([
    prisma.project.count({
      where: {
        OR: [
          { createdById: req.user!.id },
          { members: { some: { userId: req.user!.id } } }
        ]
      }
    }),
    prisma.aIRequest.count({ where }),
    prisma.aIRequest.aggregate({
      where,
      _sum: { tokensUsed: true }
    })
  ]);

  res.json({
    success: true,
    data: {
      projects: projectCount,
      aiRequests: aiRequestCount,
      aiTokens: aiTokens._sum.tokensUsed || 0
    }
  });
}));

export { router as subscriptionRouter };
