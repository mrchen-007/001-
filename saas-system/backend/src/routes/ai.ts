import express from 'express';
import { runReActAudit } from '../services/auditService';

const router = express.Router();

// API：POST /api/audit/react
router.post('/react', async (req, res) => {
  const { changeOrder } = req.body;

  if (!changeOrder) {
    return res.status(400).json({ error: '请传入变更单内容' });
  }

  const result = await runReActAudit(changeOrder);
  res.json(result);
});

export default router;