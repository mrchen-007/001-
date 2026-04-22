import express from 'express';
import auditRoutes from './routes/auditRoutes';

const app = express();
const PORT = 3000;

// 中间件
app.use(express.json());

// 挂载API
app.use('/api/audit', auditRoutes);

// 启动服务
app.listen(PORT, () => {
  console.log(`✅ 后端服务已启动：http://localhost:${PORT}`);
  console.log('✅ API：POST http://localhost:3000/api/audit/react');
});