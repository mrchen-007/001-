import express from 'express';
import { body } from 'express-validator';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = express.Router();
const prisma = new PrismaClient();

// 获取当前用户信息
router.get('/me', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      avatar: true,
      role: true,
      status: true,
      createdAt: true
    }
  });

  // 获取用户的组织和订阅信息
  const organizations = await prisma.organizationMember.findMany({
    where: { userId: req.user!.id },
    include: {
      organization: {
        select: { id: true, name: true, logo: true }
      }
    }
  });

  const subscriptions = await prisma.subscription.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    take: 1
  });

  res.json({
    success: true,
    data: {
      ...user,
      organizations,
      subscription: subscriptions[0] || null
    }
  });
}));

// 更新用户信息
router.put('/me', authenticate, [
  body('name').optional().trim(),
  body('phone').optional().trim(),
  body('avatar').optional().trim()
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { name, phone, avatar } = req.body;

  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data: { name, phone, avatar },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      avatar: true,
      role: true,
      status: true
    }
  });

  res.json({
    success: true,
    data: user
  });
}));

// 修改密码
router.put('/me/password', authenticate, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 6 })
], asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const { currentPassword, newPassword } = req.body;

  const user = await prisma.user.findUnique({
    where: { id: req.user!.id }
  });

  if (!user) {
    return res.status(404).json({
      success: false,
      error: { message: 'User not found', code: 'NOT_FOUND' }
    });
  }

  // 验证当前密码
  const isValid = await bcrypt.compare(currentPassword, user.password);

  if (!isValid) {
    return res.status(401).json({
      success: false,
      error: { message: 'Current password is incorrect', code: 'INVALID_PASSWORD' }
    });
  }

  // 更新密码
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: req.user!.id },
    data: { password: hashedPassword }
  });

  res.json({
    success: true,
    message: 'Password updated successfully'
  });
}));

// 获取用户组织列表
router.get('/organizations', authenticate, asyncHandler(async (req: AuthRequest, res: express.Response) => {
  const organizations = await prisma.organizationMember.findMany({
    where: { userId: req.user!.id },
    include: {
      organization: {
        include: {
          _count: {
            select: { members: true, projects: true }
          }
        }
      }
    }
  });

  res.json({
    success: true,
    data: organizations
  });
}));

export { router as userRouter };
