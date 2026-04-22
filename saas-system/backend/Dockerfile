# 构建阶段
FROM node:18-alpine AS builder

WORKDIR /app

# 复制package文件
COPY package*.json ./
COPY prisma ./prisma/

# 安装依赖
RUN npm ci

# 复制源代码
COPY . .

# 生成Prisma客户端
RUN npx prisma generate

# 编译TypeScript
RUN npm run build

# 生产阶段
FROM node:18-alpine

WORKDIR /app

# 安装必要工具
RUN apk add --no-cache openssl

# 复制package文件
COPY package*.json ./
COPY prisma ./prisma/

# 安装生产依赖
RUN npm ci --only=production

# 生成Prisma客户端
RUN npx prisma generate

# 复制编译后的代码
COPY --from=builder /app/dist ./dist

# 创建上传目录
RUN mkdir -p uploads

# 暴露端口
EXPOSE 3001

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

# 启动命令
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/index.js"]
