import express from 'express';
import { body, param } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = express.Router();
const prisma = new PrismaClient();

// 获取项目列表
router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { status, search } = req.query;
  const userId = req.user!.id;

  const where: any = {
    OR: [
      { createdById: userId },
      { members: { some: { userId } } }
    ]
  };

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR.push(
      { name: { contains: search as string, mode: 'insensitive' } },
      { code: { contains: search as string, mode: 'insensitive' } }
    );
  }

  const projects = await prisma.project.findMany({
    where,
    include: {
      organization: {
        select: { id: true, name: true }
      },
      members: {
        include: {
          user: {
            select: { id: true, name: true, avatar: true }
          }
        }
      },
      _count: {
        select: {
          contracts: true,
          boqs: true,
          settlements: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json({
    success: true,
    data: projects
  });
}));

// 获取单个项目
router.get('/:id', authenticate, [
  param('id').isUUID()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;

  const project = await prisma.project.findFirst({
    where: {
      id,
      OR: [
        { createdById: req.user!.id },
        { members: { some: { userId: req.user!.id } } }
      ]
    },
    include: {
      organization: true,
      members: {
        include: {
          user: {
            select: { id: true, name: true, email: true, avatar: true }
          }
        }
      },
      contracts: {
        orderBy: { createdAt: 'desc' },
        take: 5
      },
      boqs: {
        orderBy: { createdAt: 'desc' },
        take: 5
      },
      settlements: {
        orderBy: { createdAt: 'desc' },
        take: 5
      }
    }
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      error: { message: 'Project not found', code: 'NOT_FOUND' }
    });
  }

  res.json({
    success: true,
    data: project
  });
}));

// 创建项目
router.post('/', authenticate, [
  body('name').trim().notEmpty(),
  body('code').trim().notEmpty(),
  body('budget').optional().isDecimal(),
  body('startDate').isISO8601(),
  body('endDate').optional().isISO8601()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { name, code, description, budget, startDate, endDate, organizationId, location } = req.body;

  // 检查项目代码是否已存在
  const existingProject = await prisma.project.findUnique({
    where: { code }
  });

  if (existingProject) {
    return res.status(409).json({
      success: false,
      error: { message: 'Project code already exists', code: 'CODE_EXISTS' }
    });
  }

  const project = await prisma.project.create({
    data: {
      name,
      code,
      description,
      budget: budget ? parseFloat(budget) : 0,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      location,
      organizationId,
      createdById: req.user!.id
    },
    include: {
      organization: {
        select: { id: true, name: true }
      }
    }
  });

  res.status(201).json({
    success: true,
    data: project
  });
}));

// 更新项目
router.put('/:id', authenticate, [
  param('id').isUUID()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;
  const { name, description, budget, actualCost, status, progress, endDate, location } = req.body;

  // 检查权限
  const existingProject = await prisma.project.findFirst({
    where: {
      id,
      OR: [
        { createdById: req.user!.id },
        { members: { some: { userId: req.user!.id, role: 'MANAGER' } } }
      ]
    }
  });

  if (!existingProject) {
    return res.status(404).json({
      success: false,
      error: { message: 'Project not found or no permission', code: 'NOT_FOUND' }
    });
  }

  const project = await prisma.project.update({
    where: { id },
    data: {
      name,
      description,
      budget: budget !== undefined ? parseFloat(budget) : undefined,
      actualCost: actualCost !== undefined ? parseFloat(actualCost) : undefined,
      status,
      progress,
      endDate: endDate ? new Date(endDate) : undefined,
      location
    }
  });

  res.json({
    success: true,
    data: project
  });
}));

// 删除项目
router.delete('/:id', authenticate, [
  param('id').isUUID()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;

  // 检查权限（只有创建者可以删除）
  const existingProject = await prisma.project.findFirst({
    where: {
      id,
      createdById: req.user!.id
    }
  });

  if (!existingProject) {
    return res.status(404).json({
      success: false,
      error: { message: 'Project not found or no permission', code: 'NOT_FOUND' }
    });
  }

  await prisma.project.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Project deleted successfully'
  });
}));

// 添加项目成员
router.post('/:id/members', authenticate, [
  param('id').isUUID(),
  body('userId').isUUID(),
  body('role').isIn(['MANAGER', 'MEMBER', 'VIEWER'])
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id } = req.params;
  const { userId, role } = req.body;

  // 检查权限
  const project = await prisma.project.findFirst({
    where: {
      id,
      OR: [
        { createdById: req.user!.id },
        { members: { some: { userId: req.user!.id, role: 'MANAGER' } } }
      ]
    }
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      error: { message: 'Project not found or no permission', code: 'NOT_FOUND' }
    });
  }

  // 检查用户是否已在项目中
  const existingMember = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId: id,
        userId
      }
    }
  });

  if (existingMember) {
    return res.status(409).json({
      success: false,
      error: { message: 'User is already a member', code: 'MEMBER_EXISTS' }
    });
  }

  const member = await prisma.projectMember.create({
    data: {
      projectId: id,
      userId,
      role
    },
    include: {
      user: {
        select: { id: true, name: true, email: true, avatar: true }
      }
    }
  });

  res.status(201).json({
    success: true,
    data: member
  });
}));

// 移除项目成员
router.delete('/:id/members/:userId', authenticate, [
  param('id').isUUID(),
  param('userId').isUUID()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { id, userId } = req.params;

  // 检查权限
  const project = await prisma.project.findFirst({
    where: {
      id,
      OR: [
        { createdById: req.user!.id },
        { members: { some: { userId: req.user!.id, role: 'MANAGER' } } }
      ]
    }
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      error: { message: 'Project not found or no permission', code: 'NOT_FOUND' }
    });
  }

  await prisma.projectMember.delete({
    where: {
      projectId_userId: {
        projectId: id,
        userId
      }
    }
  });

  res.json({
    success: true,
    message: 'Member removed successfully'
  });
}));

export { router as projectRouter };
