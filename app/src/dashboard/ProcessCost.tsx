import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  DollarSign,
  Plus,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  X,
  Upload
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useProjects } from '@/hooks/useProjects';
import { useContracts } from '@/hooks/useContracts';
import { useProcessCosts } from '@/hooks/useCostManagement';
import type { ProcessCost, ChangeOrder, ProgressPayment } from '@/lib/types';

// Modal组件
function Modal({ isOpen, onClose, title, children, size = 'lg' }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; size?: 'sm' | 'md' | 'lg' }) {
  if (!isOpen) return null;
  
  const sizeClasses = {
    sm: 'max-w-lg',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
  };
  
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`relative bg-[#1a1a2e] border border-white/10 rounded-xl ${sizeClasses[size]} w-[90%] max-h-[80vh] overflow-y-auto z-[101]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between p-4 border-b border-white/10 bg-[#1a1a2e]">
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

// 设计变更组件
function ChangeOrderSection({ 
  processCost, 
  onChangeOrderUpdate, 
  onChangeOrderDelete 
}: { 
  processCost: ProcessCost;
  onChangeOrderUpdate: (processCostId: string, changeOrderId: string, data: Partial<ChangeOrder>) => void;
  onChangeOrderDelete: (processCostId: string, changeOrderId: string) => void;
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newChangeOrder, setNewChangeOrder] = useState({
    description: '',
    amount: 0,
    changeType: 'design' as 'design' | 'visa' | 'other',
    requestedAt: '',
    approved: false,
  });

  const handleAdd = () => {
    if (!newChangeOrder.description || newChangeOrder.amount <= 0) {
      alert('请填写变更描述和金额');
      return;
    }
    // 父组件处理
    setNewChangeOrder({ description: '', amount: 0, changeType: 'design', requestedAt: '', approved: false });
    setShowAddForm(false);
  };

  const totalChangeAmount = processCost.changeOrders.reduce((sum: number, co: ChangeOrder) => sum + co.amount, 0);
  const approvedChangeAmount = processCost.changeOrders.filter(co => co.approved).reduce((sum: number, co: ChangeOrder) => sum + co.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-white font-medium">设计变更与签证</h4>
        <Button size="sm" className="bg-purple-500 hover:bg-purple-600 text-white" onClick={() => setShowAddForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          新增变更
        </Button>
      </div>

      {showAddForm && (
        <div className="bg-white/5 rounded-lg p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-white/70 text-xs">变更描述</Label>
              <Input
                value={newChangeOrder.description}
                onChange={(e) => setNewChangeOrder({ ...newChangeOrder, description: e.target.value })}
                placeholder="如：幕墙材料更换"
                className="mt-1 bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <Label className="text-white/70 text-xs">变更金额（万元）</Label>
              <Input
                type="number"
                value={newChangeOrder.amount}
                onChange={(e) => setNewChangeOrder({ ...newChangeOrder, amount: parseFloat(e.target.value) || 0 })}
                placeholder="0.00"
                className="mt-1 bg-white/5 border-white/10 text-white"
              />
            </div>
          </div>
          <div>
            <Label className="text-white/70 text-xs">变更类型</Label>
            <select
              value={newChangeOrder.changeType}
              onChange={(e) => setNewChangeOrder({ ...newChangeOrder, changeType: e.target.value as 'design' | 'visa' | 'other' })}
              className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
            >
              <option value="design" className="bg-[#1a1a2e]">设计变更</option>
              <option value="visa" className="bg-[#1a1a2e]">现场签证</option>
              <option value="other" className="bg-[#1a1a2e]">其他</option>
            </select>
          </div>
          <div>
            <Label className="text-white/70 text-xs">提出日期</Label>
            <Input
              type="date"
              value={newChangeOrder.requestedAt}
              onChange={(e) => setNewChangeOrder({ ...newChangeOrder, requestedAt: e.target.value })}
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10" onClick={() => setShowAddForm(false)}>
              取消
            </Button>
            <Button size="sm" className="bg-purple-500 hover:bg-purple-600 text-white" onClick={handleAdd}>
              添加
            </Button>
          </div>
        </div>
      )}

      {processCost.changeOrders.length > 0 ? (
        <div className="space-y-2">
          {processCost.changeOrders.map((changeOrder: ChangeOrder, index: number) => (
            <div key={changeOrder.id} className="bg-white/5 rounded-lg p-4 border border-white/5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 text-xs flex items-center justify-center font-medium">
                      {index + 1}
                    </span>
                    <span className="text-white font-medium">{changeOrder.description}</span>
                    <Badge className={`text-xs ${
                      changeOrder.changeType === 'design' 
                        ? 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                        : changeOrder.changeType === 'visa'
                        ? 'bg-orange-500/10 text-orange-300 border-orange-500/20'
                        : 'bg-gray-500/10 text-gray-300 border-gray-500/20'
                    }`}>
                      {changeOrder.changeType === 'design' ? '设计变更' : changeOrder.changeType === 'visa' ? '现场签证' : '其他'}
                    </Badge>
                    {changeOrder.approved && (
                      <Badge className="bg-green-500/10 text-green-300 border-green-500/20 text-xs">
                        已批准
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-white/50">
                    <span>变更金额：<span className="text-purple-400 font-medium">¥{changeOrder.amount}万</span></span>
                    {changeOrder.requestedAt && (
                      <span>提出日期：<span className="text-white">{changeOrder.requestedAt}</span></span>
                    )}
                    {changeOrder.approvedAt && (
                      <span>批准日期：<span className="text-green-400">{changeOrder.approvedAt}</span></span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-white/20 text-white hover:bg-white/10"
                    onClick={() => onChangeOrderUpdate(processCost.id, changeOrder.id, { approved: !changeOrder.approved, approvedAt: !changeOrder.approved ? new Date().toISOString().split('T')[0] : undefined })}
                  >
                    {changeOrder.approved ? <Clock className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-red-500/50 text-red-300 hover:bg-red-500/10"
                    onClick={() => onChangeOrderDelete(processCost.id, changeOrder.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-white/40">
          <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
          <p>暂无变更记录</p>
        </div>
      )}

      {/* 变更汇总 */}
      <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-5 h-5 text-purple-400" />
          <span className="text-purple-300 font-medium">变更统计</span>
        </div>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-white/50">变更总数</span>
            <p className="text-white font-semibold">{processCost.changeOrders.length} 个</p>
          </div>
          <div>
            <span className="text-white/50">总变更金额</span>
            <p className="text-purple-400 font-semibold">¥{totalChangeAmount}万</p>
          </div>
          <div>
            <span className="text-white/50">已批准金额</span>
            <p className="text-green-400 font-semibold">¥{approvedChangeAmount}万</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// 进度款支付组件
function ProgressPaymentSection({ 
  processCost, 
  onPaymentUpdate, 
  onPaymentDelete 
}: { 
  processCost: ProcessCost;
  onPaymentUpdate: (processCostId: string, paymentId: string, data: Partial<ProgressPayment>) => void;
  onPaymentDelete: (processCostId: string, paymentId: string) => void;
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPayment, setNewPayment] = useState({
    amount: 0,
    paymentPeriod: '',
    dueDate: '',
    paid: false,
  });

  const handleAdd = () => {
    if (!newPayment.amount || !newPayment.paymentPeriod) {
      alert('请填写付款金额和期间');
      return;
    }
    // 父组件处理
    setNewPayment({ amount: 0, paymentPeriod: '', dueDate: '', paid: false });
    setShowAddForm(false);
  };

  const totalPaid = processCost.progressPayments.filter(p => p.paid).reduce((sum: number, p: ProgressPayment) => sum + p.amount, 0);
  const totalPending = processCost.progressPayments.filter(p => !p.paid).reduce((sum: number, p: ProgressPayment) => sum + p.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-white font-medium">进度款支付</h4>
        <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white" onClick={() => setShowAddForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          新增付款
        </Button>
      </div>

      {showAddForm && (
        <div className="bg-white/5 rounded-lg p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-white/70 text-xs">付款金额（万元）</Label>
              <Input
                type="number"
                value={newPayment.amount}
                onChange={(e) => setNewPayment({ ...newPayment, amount: parseFloat(e.target.value) || 0 })}
                placeholder="0.00"
                className="mt-1 bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <Label className="text-white/70 text-xs">付款期间</Label>
              <Input
                value={newPayment.paymentPeriod}
                onChange={(e) => setNewPayment({ ...newPayment, paymentPeriod: e.target.value })}
                placeholder="如：2024年1月-3月"
                className="mt-1 bg-white/5 border-white/10 text-white"
              />
            </div>
          </div>
          <div>
            <Label className="text-white/70 text-xs">应付款日期</Label>
            <Input
              type="date"
              value={newPayment.dueDate}
              onChange={(e) => setNewPayment({ ...newPayment, dueDate: e.target.value })}
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10" onClick={() => setShowAddForm(false)}>
              取消
            </Button>
            <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white" onClick={handleAdd}>
              添加
            </Button>
          </div>
        </div>
      )}

      {processCost.progressPayments.length > 0 ? (
        <div className="space-y-2">
          {processCost.progressPayments.map((payment: ProgressPayment, index: number) => (
            <div key={payment.id} className="bg-white/5 rounded-lg p-4 border border-white/5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-green-500/20 text-green-400 text-xs flex items-center justify-center font-medium">
                      {index + 1}
                    </span>
                    <span className="text-white font-medium">{payment.paymentPeriod}</span>
                    <Badge className={`text-xs ${payment.paid 
                      ? 'bg-green-500/10 text-green-300 border-green-500/20'
                      : 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20'
                    }`}>
                      {payment.paid ? '已支付' : '待支付'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-white/50">
                    <span>付款金额：<span className="text-green-400 font-medium">¥{payment.amount}万</span></span>
                    {payment.dueDate && (
                      <span>应付款日：<span className="text-white">{payment.dueDate}</span></span>
                    )}
                    {payment.paidAt && (
                      <span>实际付款：<span className="text-green-400">{payment.paidAt}</span></span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-white/20 text-white hover:bg-white/10"
                    onClick={() => onPaymentUpdate(processCost.id, payment.id, { paid: !payment.paid, paidAt: !payment.paid ? new Date().toISOString().split('T')[0] : undefined })}
                  >
                    {payment.paid ? <Clock className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-red-500/50 text-red-300 hover:bg-red-500/10"
                    onClick={() => onPaymentDelete(processCost.id, payment.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-white/40">
          <DollarSign className="w-10 h-10 mx-auto mb-2 opacity-50" />
          <p>暂无付款记录</p>
        </div>
      )}

      {/* 付款汇总 */}
      <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <DollarSign className="w-5 h-5 text-green-400" />
          <span className="text-green-300 font-medium">付款统计</span>
        </div>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-white/50">付款次数</span>
            <p className="text-white font-semibold">{processCost.progressPayments.length} 笔</p>
          </div>
          <div>
            <span className="text-white/50">已付金额</span>
            <p className="text-green-400 font-semibold">¥{totalPaid}万</p>
          </div>
          <div>
            <span className="text-white/50">待付金额</span>
            <p className="text-yellow-400 font-semibold">¥{totalPending}万</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// 成本预警组件
function CostAlertSection({ processCost }: { processCost: ProcessCost }) {
  const budget = processCost.contractTotalCost || 0;
  const actualCost = processCost.actualCost || 0;
  const changeOrdersTotal = processCost.changeOrders.reduce((sum, co) => sum + co.amount, 0);
  const totalCommitted = actualCost + changeOrdersTotal;
  const variance = budget - totalCommitted;
  const variancePercent = (variance / budget) * 100;
  const isOverBudget = variance < 0;
  const isNearLimit = variancePercent < 10 && variancePercent >= 0;

  // 计算预计最终成本
  const projectedFinalCost = totalCommitted + (processCost.progressPayments.filter(p => !p.paid).reduce((sum, p) => sum + p.amount, 0));
  const projectedVariance = budget - projectedFinalCost;

  return (
    <div className="space-y-4">
      <h4 className="text-white font-medium">成本预警分析</h4>
      
      {/* 预算执行情况 */}
      <div className="bg-white/5 rounded-lg p-4 border border-white/5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-white/70">预算执行情况</span>
          <Badge className={`${isOverBudget ? 'bg-red-500/10 text-red-300 border-red-500/20' : isNearLimit ? 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20' : 'bg-green-500/10 text-green-300 border-green-500/20'}`}>
            {isOverBudget ? '预算超支' : isNearLimit ? '接近限额' : '正常'}
          </Badge>
        </div>
        
        {/* 预算进度条 */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-white/60">
            <span>已发生成本：¥{actualCost}万</span>
            <span>变更签证：¥{changeOrdersTotal}万</span>
            <span>已承诺：¥{totalCommitted}万</span>
          </div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden relative">
            <div 
              className={`h-full transition-all ${isOverBudget ? 'bg-red-500' : isNearLimit ? 'bg-yellow-500' : 'bg-green-500'}`}
              style={{ width: `${Math.min((totalCommitted / budget) * 100, 100)}%` }}
            />
            {isOverBudget && (
              <div 
                className="absolute top-0 h-full bg-red-500/30"
                style={{ width: `${(Math.abs(variance) / budget) * 100}%`, left: '100%' }}
              />
            )}
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-white/40">0%</span>
            <span className="text-white/40">预算：¥{budget}万</span>
            <span className="text-white/40">100%</span>
          </div>
        </div>
      </div>

      {/* 预警指标 */}
      <div className="grid grid-cols-2 gap-3">
        <div className={`p-3 rounded-lg border ${isOverBudget ? 'bg-red-500/10 border-red-500/20' : 'bg-white/5 border-white/10'}`}>
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className={`w-4 h-4 ${isOverBudget ? 'text-red-400' : 'text-white/60'}`} />
            <span className="text-white/70 text-sm">成本偏差</span>
          </div>
          <p className={`text-lg font-semibold ${isOverBudget ? 'text-red-400' : 'text-white'}`}>
            {isOverBudget ? '-' : ''}¥{Math.abs(variance)}万
          </p>
          <p className="text-xs text-white/50">{variancePercent.toFixed(1)}%</p>
        </div>

        <div className={`p-3 rounded-lg border ${isNearLimit && !isOverBudget ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-white/5 border-white/10'}`}>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className={`w-4 h-4 ${isNearLimit && !isOverBudget ? 'text-yellow-400' : 'text-white/60'}`} />
            <span className="text-white/70 text-sm">预计最终成本</span>
          </div>
          <p className="text-lg font-semibold text-white">¥{projectedFinalCost}万</p>
          <p className={`text-xs ${projectedVariance < 0 ? 'text-red-400' : projectedVariance < budget * 0.1 ? 'text-yellow-400' : 'text-green-400'}`}>
            {projectedVariance < 0 ? '超支' : '结余'} ¥{Math.abs(projectedVariance)}万
          </p>
        </div>
      </div>

      {/* 预警建议 */}
      {(isOverBudget || isNearLimit) && (
        <div className={`p-4 rounded-lg border ${isOverBudget ? 'bg-red-500/10 border-red-500/20' : 'bg-yellow-500/10 border-yellow-500/20'}`}>
          <div className="flex items-start gap-2">
            <AlertTriangle className={`w-5 h-5 mt-0.5 ${isOverBudget ? 'text-red-400' : 'text-yellow-400'}`} />
            <div>
              <p className={`font-medium mb-1 ${isOverBudget ? 'text-red-300' : 'text-yellow-300'}`}>
                {isOverBudget ? '成本超支警告' : '成本接近预警线'}
              </p>
              <p className="text-sm text-white/70">
                {isOverBudget 
                  ? `当前已超支 ¥${Math.abs(variance)}万（${Math.abs(variancePercent).toFixed(1)}%），建议立即采取成本控制措施。`
                  : `当前成本已使用 ${(totalCommitted / budget * 100).toFixed(1)}%，剩余预算仅 ¥${variance.toFixed(0)}万，请注意控制后续支出。`
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProcessCost() {
  const { projects } = useProjects();
  const { contracts } = useContracts();
  const { processCosts, createProcessCost, updateProcessCost, deleteProcessCost, deleteChangeOrder, deleteProgressPayment, getByProject } = useProcessCosts();
  
  const [viewLevel, setViewLevel] = useState<'overview' | 'project' | 'detail'>('overview');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedProcessCost, setSelectedProcessCost] = useState<ProcessCost | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProcessCost, setEditingProcessCost] = useState<ProcessCost | null>(null);
  const [formData, setFormData] = useState({
    projectId: '',
    contractId: '',
    contractTotalCost: 0,
    actualCost: 0,
  });

  // 获取项目的合同
  const getProjectContracts = (projectId: string) => {
    return contracts.filter(c => c.projectId === projectId);
  };

  // 格式化金额
  const formatMoney = (value: number) => {
    if (value >= 10000) return `¥${(value / 10000).toFixed(1)}亿`;
    return `¥${value.toFixed(0)}万`;
  };

  // 重置表单
  const resetForm = (projectId?: string) => {
    const pid = projectId || (projects.length > 0 ? projects[0].id : '');
    setFormData({
      projectId: pid,
      contractId: '',
      contractTotalCost: 0,
      actualCost: 0,
    });
  };

  // 打开新增模态框
  const handleOpenAdd = (projectId?: string) => {
    resetForm(projectId);
    setEditingProcessCost(null);
    setIsModalOpen(true);
  };

  // 打开编辑模态框
  const handleOpenEdit = (processCost: ProcessCost) => {
    setFormData({
      projectId: processCost.projectId,
      contractId: processCost.contractId,
      contractTotalCost: processCost.contractTotalCost,
      actualCost: processCost.actualCost,
    });
    setEditingProcessCost(processCost);
    setIsModalOpen(true);
  };

  // 提交表单
  const handleSubmit = () => {
    if (!formData.contractId) {
      alert('请选择关联合同');
      return;
    }

    if (editingProcessCost) {
      updateProcessCost(editingProcessCost.id, formData);
    } else {
      createProcessCost({
        ...formData,
        changeOrders: [],
        progressPayments: [],
      });
    }
    
    setIsModalOpen(false);
    setEditingProcessCost(null);
    resetForm();
  };

  // 1级：模块总入口
  if (viewLevel === 'overview') {
    const totalBudget = processCosts.reduce((sum, p) => sum + p.contractTotalCost, 0);
    const totalActual = processCosts.reduce((sum, p) => sum + p.actualCost, 0);
    const totalChanges = processCosts.reduce((sum, p) => sum + p.changeOrders.reduce((s, co) => s + co.amount, 0), 0);
    const overBudgetCount = processCosts.filter(p => {
      const committed = p.actualCost + p.changeOrders.reduce((sum, co) => sum + co.amount, 0);
      return committed > p.contractTotalCost;
    }).length;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">过程造价与成本管控</h1>
            <p className="text-white/50 text-sm mt-1">设计变更追踪、进度款审核、成本异常预警</p>
          </div>
          <Button className="bg-purple-500 hover:bg-purple-600 text-white" onClick={() => {
            if (projects.length === 0) {
              alert('请先创建项目');
              return;
            }
            handleOpenAdd();
          }}>
            <Upload className="w-4 h-4 mr-2" />
            新增成本跟踪
          </Button>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">跟踪项目数</p>
                  <p className="text-2xl font-bold text-white mt-1">{processCosts.length}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">合同总造价</p>
                  <p className="text-2xl font-bold text-white mt-1">{formatMoney(totalBudget)}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">已发生成本</p>
                  <p className="text-2xl font-bold text-yellow-400 mt-1">{formatMoney(totalActual)}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">超支项目数</p>
                  <p className="text-2xl font-bold text-red-400 mt-1">{overBudgetCount}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 项目列表 */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const projectProcessCosts = getByProject(project.id);
            const totalBudget = projectProcessCosts.reduce((sum, p) => sum + p.contractTotalCost, 0);
            const totalActual = projectProcessCosts.reduce((sum, p) => sum + p.actualCost, 0);
            const totalChanges = projectProcessCosts.reduce((sum, p) => sum + p.changeOrders.reduce((s, co) => s + co.amount, 0), 0);
            const totalCommitted = totalActual + totalChanges;
            const variance = totalBudget - totalCommitted;
            const hasOverBudget = projectProcessCosts.some(p => {
              const committed = p.actualCost + p.changeOrders.reduce((sum, co) => sum + co.amount, 0);
              return committed > p.contractTotalCost;
            });
            
            return (
              <Card 
                key={project.id} 
                className="bg-[#111118] border-white/10 hover:border-purple-500/30 transition-all cursor-pointer"
                onClick={() => {
                  setSelectedProjectId(project.id);
                  setViewLevel('project');
                }}
              >
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-purple-400" />
                    {project.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">跟踪合同数</span>
                      <Badge variant="secondary" className="bg-blue-500/10 text-blue-300 border-blue-500/20">
                        {projectProcessCosts.length} 个
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">合同总造价</span>
                      <span className="text-purple-400 font-medium">{formatMoney(totalBudget)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">已发生成本</span>
                      <span className="text-yellow-400">{formatMoney(totalActual)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">变更签证</span>
                      <span className="text-orange-400">{formatMoney(totalChanges)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">成本状态</span>
                      <Badge className={hasOverBudget 
                        ? 'bg-red-500/10 text-red-300 border-red-500/20'
                        : variance < totalBudget * 0.1
                        ? 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20'
                        : 'bg-green-500/10 text-green-300 border-green-500/20'
                      }>
                        {hasOverBudget ? '已超支' : variance < totalBudget * 0.1 ? '接近限额' : '正常'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t border-white/10 pt-4">
                  <div className="w-full flex items-center justify-between text-sm text-white/60">
                    <span>已承诺成本</span>
                    <span className={`${totalCommitted > totalBudget ? 'text-red-400' : 'text-white'}`}>
                      {formatMoney(totalCommitted)}
                    </span>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {projects.length === 0 && (
          <div className="text-center py-16">
            <Activity className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-white/60 text-lg">暂无项目数据</p>
            <p className="text-white/40 text-sm mt-2">请先创建项目后再配置成本跟踪</p>
          </div>
        )}
      </div>
    );
  }

  // 2级：项目成本详情页
  if (viewLevel === 'project' && selectedProjectId) {
    const project = projects.find(p => p.id === selectedProjectId);
    const projectProcessCosts = getByProject(selectedProjectId);
    
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setViewLevel('overview')}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">{project?.name} - 过程成本管控</h1>
            <p className="text-white/50 text-sm mt-1">跟踪合同数：{projectProcessCosts.length} 个</p>
          </div>
        </div>

        {/* 成本跟踪列表 */}
        <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-semibold">合同成本跟踪</h3>
              <Button size="sm" className="bg-purple-500 hover:bg-purple-600 text-white" onClick={() => handleOpenAdd(selectedProjectId)}>
                <Plus className="w-4 h-4 mr-2" />
                新增跟踪
              </Button>
            </div>
          </div>
          
          {projectProcessCosts.length > 0 ? (
            <div className="divide-y divide-white/5">
              {projectProcessCosts.map((processCost) => {
                const contract = contracts.find(c => c.id === processCost.contractId);
                const totalChanges = processCost.changeOrders.reduce((sum, co) => sum + co.amount, 0);
                const totalCommitted = processCost.actualCost + totalChanges;
                const variance = processCost.contractTotalCost - totalCommitted;
                const hasOverBudget = totalCommitted > processCost.contractTotalCost;
                
                return (
                  <div 
                    key={processCost.id} 
                    className="p-4 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <FileText className="w-5 h-5 text-purple-400" />
                          <span className="text-white font-medium">
                            {contract?.name || '未关联合同'}
                          </span>
                          {hasOverBudget ? (
                            <Badge className="bg-red-500/10 text-red-300 border-red-500/20 text-xs">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              已超支
                            </Badge>
                          ) : variance < processCost.contractTotalCost * 0.1 ? (
                            <Badge className="bg-yellow-500/10 text-yellow-300 border-yellow-500/20 text-xs">
                              <Clock className="w-3 h-3 mr-1" />
                              接近限额
                            </Badge>
                          ) : (
                            <Badge className="bg-green-500/10 text-green-300 border-green-500/20 text-xs">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              正常
                            </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-white/50 mb-3">
                          <div>
                            <span className="text-white/40">合同造价：</span>
                            <span className="text-white font-medium">{formatMoney(processCost.contractTotalCost)}</span>
                          </div>
                          <div>
                            <span className="text-white/40">已发生成本：</span>
                            <span className="text-yellow-400">{formatMoney(processCost.actualCost)}</span>
                          </div>
                          <div>
                            <span className="text-white/40">变更签证：</span>
                            <span className="text-purple-400">{formatMoney(totalChanges)}</span>
                          </div>
                          <div>
                            <span className="text-white/40">已承诺总计：</span>
                            <span className={hasOverBudget ? 'text-red-400' : 'text-white'}>{formatMoney(totalCommitted)}</span>
                          </div>
                        </div>
                        {/* 预算执行进度条 */}
                        <div className="mb-2">
                          <div className="flex items-center justify-between text-xs text-white/50 mb-1">
                            <span>预算执行率</span>
                            <span>{((totalCommitted / processCost.contractTotalCost) * 100).toFixed(1)}%</span>
                          </div>
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all ${hasOverBudget ? 'bg-red-500' : (totalCommitted / processCost.contractTotalCost) > 0.9 ? 'bg-yellow-500' : 'bg-green-500'}`}
                              style={{ width: `${Math.min((totalCommitted / processCost.contractTotalCost) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="border-white/20 text-white hover:bg-white/10"
                          onClick={() => {
                            setSelectedProcessCost(processCost);
                            setViewLevel('detail');
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          详情
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="border-purple-500/50 text-purple-300 hover:bg-purple-500/10"
                          onClick={() => handleOpenEdit(processCost)}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          编辑
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="border-red-500/50 text-red-300 hover:bg-red-500/10"
                          onClick={() => {
                            if (confirm('确定删除此成本跟踪？')) {
                              deleteProcessCost(processCost.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <Activity className="w-12 h-12 mx-auto text-white/20 mb-3" />
              <p className="text-white/60">暂无成本跟踪配置</p>
              <Button 
                variant="outline" 
                size="sm"
                className="mt-4 border-purple-500/50 text-purple-300 hover:bg-purple-500/10"
                onClick={() => handleOpenAdd(selectedProjectId)}
              >
                <Plus className="w-4 h-4 mr-2" />
                配置成本跟踪
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3级：成本详情页
  if (viewLevel === 'detail' && selectedProcessCost) {
    const contract = contracts.find(c => c.id === selectedProcessCost.contractId);
    const totalChanges = selectedProcessCost.changeOrders.reduce((sum, co) => sum + co.amount, 0);
    const totalCommitted = selectedProcessCost.actualCost + totalChanges;
    const variance = selectedProcessCost.contractTotalCost - totalCommitted;
    
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setViewLevel('project')}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">成本跟踪详情</h1>
            <p className="text-white/50 text-sm mt-1">{contract?.name || '未关联合同'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 基本信息 */}
          <Card className="bg-[#111118] border-white/10 lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-400" />
                基本信息
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">关联合同</span>
                <span className="text-white font-medium text-right">{contract?.name || '未关联'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">合同总造价</span>
                <span className="text-white font-medium">¥{contract?.amount || 0}万</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">预算成本</span>
                <span className="text-xl font-bold text-purple-400">{formatMoney(selectedProcessCost.contractTotalCost)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">已发生成本</span>
                <span className="text-yellow-400 font-medium">{formatMoney(selectedProcessCost.actualCost)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">变更签证总额</span>
                <span className="text-purple-400">{formatMoney(totalChanges)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">已承诺总计</span>
                <span className={`text-lg font-semibold ${totalCommitted > selectedProcessCost.contractTotalCost ? 'text-red-400' : 'text-white'}`}>
                  {formatMoney(totalCommitted)}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-white/50">成本偏差</span>
                <span className={`text-lg font-semibold ${variance < 0 ? 'text-red-400' : 'text-green-400'}`}>
                  {variance < 0 ? '-' : ''}{formatMoney(Math.abs(variance))}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* 设计变更与签证 */}
          <Card className="bg-[#111118] border-white/10 lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                设计变更与签证
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChangeOrderSection
                processCost={selectedProcessCost}
                onChangeOrderUpdate={(_processCostId, changeOrderId, data) => {
                  const { changeOrders, ...rest } = selectedProcessCost;
                  const updated = changeOrders.map(co => co.id === changeOrderId ? { ...co, ...data } : co);
                  updateProcessCost(selectedProcessCost.id, { ...rest, changeOrders: updated });
                }}
                onChangeOrderDelete={(_processCostId, coId) => deleteChangeOrder(selectedProcessCost.id, coId)}
              />
            </CardContent>
          </Card>
        </div>

        {/* 进度款支付 */}
        <Card className="bg-[#111118] border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-400" />
              进度款支付
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ProgressPaymentSection 
              processCost={selectedProcessCost}
              onPaymentUpdate={(_processCostId, pId, data) => {
                const { progressPayments, ...rest } = selectedProcessCost;
                const updated = progressPayments.map(p => p.id === pId ? { ...p, ...data } : p);
                updateProcessCost(selectedProcessCost.id, { ...rest, progressPayments: updated });
              }}
              onPaymentDelete={(_processCostId, pId) => deleteProgressPayment(selectedProcessCost.id, pId)}
            />
          </CardContent>
        </Card>

        {/* 成本预警 */}
        <Card className="bg-[#111118] border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              成本预警分析
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CostAlertSection processCost={selectedProcessCost} />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button 
            variant="outline"
            className="border-purple-500/50 text-purple-300 hover:bg-purple-500/10"
            onClick={() => handleOpenEdit(selectedProcessCost)}
          >
            <Edit className="w-4 h-4 mr-2" />
            修改基础信息
          </Button>
        </div>
      </div>
    );
  }

  // 模态框内容
  const availableContracts = getProjectContracts(formData.projectId);
  
  return (
    <Modal 
      isOpen={isModalOpen} 
      onClose={() => {
        setIsModalOpen(false);
        setEditingProcessCost(null);
      }}
      title={editingProcessCost ? '编辑成本跟踪' : '新增成本跟踪'}
      size="lg"
    >
      <div className="space-y-4">
        <div>
          <Label className="text-white/70">关联项目</Label>
          <select
            value={formData.projectId}
            onChange={(e) => {
              setFormData({ ...formData, projectId: e.target.value, contractId: '' });
            }}
            className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
            disabled={!!editingProcessCost}
          >
            {projects.map(p => (
              <option key={p.id} value={p.id} className="bg-[#1a1a2e]">
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label className="text-white/70">关联合同</Label>
          <select
            value={formData.contractId}
            onChange={(e) => setFormData({ ...formData, contractId: e.target.value })}
            className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
          >
            <option value="">请选择合同</option>
            {availableContracts.map(c => (
              <option key={c.id} value={c.id} className="bg-[#1a1a2e]">
                {c.name} - ¥{c.amount}万
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label className="text-white/70">合同总造价（万元）</Label>
          <Input
            type="number"
            value={formData.contractTotalCost}
            onChange={(e) => setFormData({ ...formData, contractTotalCost: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
            className="mt-1 bg-white/5 border-white/10 text-white"
          />
        </div>

        <div>
          <Label className="text-white/70">已发生成本（万元）</Label>
          <Input
            type="number"
            value={formData.actualCost}
            onChange={(e) => setFormData({ ...formData, actualCost: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
            className="mt-1 bg-white/5 border-white/10 text-white"
          />
          <p className="text-white/40 text-xs mt-1">当前已支付或已确认的成本金额</p>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setIsModalOpen(false)}>
            取消
          </Button>
          <Button className="bg-purple-500 hover:bg-purple-600 text-white" onClick={handleSubmit}>
            {editingProcessCost ? '保存修改' : '创建跟踪'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}