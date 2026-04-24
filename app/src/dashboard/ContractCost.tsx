import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileSpreadsheet, 
  Upload, 
  FileText, 
  ChevronRight,
  ChevronLeft,
  Plus,
  Trash2,
  Edit,
  Eye,
  DollarSign,
  Calendar,
  PiggyBank,
  X,
  CheckCircle,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useProjects } from '@/hooks/useProjects';
import { useContracts } from '@/hooks/useContracts';
import { useContractCosts } from '@/hooks/useCostManagement';
import type { ContractCost, PaymentNode } from '@/lib/types';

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

// 付款节点配置组件
function PaymentNodeConfig({ 
  nodes, 
  onUpdate, 
  onDelete 
}: { 
  nodes: PaymentNode[]; 
  onUpdate: (nodeId: string, data: Partial<PaymentNode>) => void;
  onDelete: (nodeId: string) => void;
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newNode, setNewNode] = useState({
    nodeName: '',
    triggerCondition: '',
    paymentRatio: 0,
    dueDate: '',
    paid: false,
  });

  const handleAdd = (contractCostId: string) => {
    if (!newNode.nodeName || !newNode.triggerCondition) {
      alert('请填写节点名称和触发条件');
      return;
    }
    // 这里需要外部传入contractCostId，所以我们将通过父组件传递
    // 由于类型限制，我们将在父组件中处理
    setNewNode({ nodeName: '', triggerCondition: '', paymentRatio: 0, dueDate: '', paid: false });
    setShowAddForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-white font-medium">付款节点配置</h4>
        <Button size="sm" className="bg-cyan-500 hover:bg-cyan-600 text-white" onClick={() => setShowAddForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          添加节点
        </Button>
      </div>

      {showAddForm && (
        <div className="bg-white/5 rounded-lg p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-white/70 text-xs">节点名称</Label>
              <Input
                value={newNode.nodeName}
                onChange={(e) => setNewNode({ ...newNode, nodeName: e.target.value })}
                placeholder="如：预付款"
                className="mt-1 bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <Label className="text-white/70 text-xs">支付比例（%）</Label>
              <Input
                type="number"
                value={newNode.paymentRatio}
                onChange={(e) => setNewNode({ ...newNode, paymentRatio: parseFloat(e.target.value) || 0 })}
                placeholder="0"
                className="mt-1 bg-white/5 border-white/10 text-white"
              />
            </div>
          </div>
          <div>
            <Label className="text-white/70 text-xs">触发条件</Label>
            <Input
              value={newNode.triggerCondition}
              onChange={(e) => setNewNode({ ...newNode, triggerCondition: e.target.value })}
              placeholder="如：合同签订后7日内"
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
          </div>
          <div>
            <Label className="text-white/70 text-xs">应支付日期</Label>
            <Input
              type="date"
              value={newNode.dueDate}
              onChange={(e) => setNewNode({ ...newNode, dueDate: e.target.value })}
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10" onClick={() => setShowAddForm(false)}>
              取消
            </Button>
            <Button size="sm" className="bg-cyan-500 hover:bg-cyan-600 text-white" onClick={() => setShowAddForm(false)}>
              添加
            </Button>
          </div>
        </div>
      )}

      {nodes.length > 0 ? (
        <div className="space-y-2">
          {nodes.map((node, index) => (
            <div key={node.id} className="bg-white/5 rounded-lg p-4 border border-white/5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 text-xs flex items-center justify-center font-medium">
                      {index + 1}
                    </span>
                    <span className="text-white font-medium">{node.nodeName}</span>
                    <Badge className="bg-green-500/10 text-green-300 border-green-500/20 text-xs">
                      {node.paymentRatio}%
                    </Badge>
                    {node.paid && (
                      <Badge className="bg-blue-500/10 text-blue-300 border-blue-500/20 text-xs">
                        已支付
                      </Badge>
                    )}
                  </div>
                  <p className="text-white/50 text-sm mb-1">
                    <span className="text-white/40">触发条件：</span>{node.triggerCondition}
                  </p>
                  {node.dueDate && (
                    <p className="text-white/50 text-sm">
                      <span className="text-white/40">应支付日期：</span>{node.dueDate}
                    </p>
                  )}
                  {node.paidAt && (
                    <p className="text-white/50 text-sm">
                      <span className="text-white/40">实际支付：</span>{node.paidAt}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-white/20 text-white hover:bg-white/10"
                    onClick={() => onUpdate(node.id, { paid: !node.paid, paidAt: !node.paid ? new Date().toISOString().split('T')[0] : undefined })}
                  >
                    {node.paid ? <Clock className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-red-500/50 text-red-300 hover:bg-red-500/10"
                    onClick={() => onDelete(node.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-white/40">
          <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>暂无付款节点配置</p>
        </div>
      )}

      {/* 汇总统计 */}
      <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <PiggyBank className="w-5 h-5 text-cyan-400" />
          <span className="text-cyan-300 font-medium">付款计划汇总</span>
        </div>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-white/50">节点总数</span>
            <p className="text-white font-semibold">{nodes.length} 个</p>
          </div>
          <div>
            <span className="text-white/50">总支付比例</span>
            <p className="text-white font-semibold">{nodes.reduce((sum, n) => sum + n.paymentRatio, 0).toFixed(1)}%</p>
          </div>
          <div>
            <span className="text-white/50">已支付节点</span>
            <p className="text-green-400 font-semibold">{nodes.filter(n => n.paid).length} 个</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContractCost() {
  const { projects } = useProjects();
  const { contracts } = useContracts();
  const { contractCosts, loading, createContractCost, updateContractCost, deleteContractCost, addPaymentNode, updatePaymentNode, deletePaymentNode, getByProject } = useContractCosts();
  const [viewLevel, setViewLevel] = useState<'overview' | 'project' | 'detail'>('overview');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedContractCost, setSelectedContractCost] = useState<ContractCost | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContractCost, setEditingContractCost] = useState<ContractCost | null>(null);
  const [formData, setFormData] = useState({
    projectId: '',
    contractId: '',
    totalCost: 0,
    pricingType: 'fixed' as 'fixed' | 'adjustable',
    progressPaymentRatio: 80,
    signedAt: '',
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
      totalCost: 0,
      pricingType: 'fixed',
      progressPaymentRatio: 80,
      signedAt: new Date().toISOString().split('T')[0],
    });
  };

  // 打开新增模态框
  const handleOpenAdd = (projectId?: string) => {
    resetForm(projectId);
    setEditingContractCost(null);
    setIsModalOpen(true);
  };

  // 打开编辑模态框
  const handleOpenEdit = (contractCost: ContractCost) => {
    setFormData({
      projectId: contractCost.projectId,
      contractId: contractCost.contractId,
      totalCost: contractCost.totalCost,
      pricingType: contractCost.pricingType,
      progressPaymentRatio: contractCost.progressPaymentRatio,
      signedAt: contractCost.signedAt || new Date().toISOString().split('T')[0],
    });
    setEditingContractCost(contractCost);
    setIsModalOpen(true);
  };

  // 提交表单
  const handleSubmit = () => {
    if (!formData.contractId) {
      alert('请选择关联合同');
      return;
    }

    if (editingContractCost) {
      updateContractCost(editingContractCost.id, {
        ...formData,
        paymentNodes: editingContractCost.paymentNodes,
      });
    } else {
      createContractCost({
        ...formData,
        paymentNodes: [],
      });
    }
    
    setIsModalOpen(false);
    setEditingContractCost(null);
    resetForm();
  };

  // 处理添加付款节点
  const handleAddPaymentNode = (contractCostId: string, node: Omit<PaymentNode, 'id' | 'contractCostId'>) => {
    addPaymentNode(contractCostId, node);
  };

  // 1级：模块总入口
  if (viewLevel === 'overview') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">合同造价与价款管理</h1>
            <p className="text-white/50 text-sm mt-1">合同总造价录入、价款形式标注、付款节点配置</p>
          </div>
          <Button className="bg-cyan-500 hover:bg-cyan-600 text-white" onClick={() => {
            if (projects.length === 0) {
              alert('请先创建项目');
              return;
            }
            handleOpenAdd();
          }}>
            <Upload className="w-4 h-4 mr-2" />
            新增合同造价
          </Button>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">合同总数</p>
                  <p className="text-2xl font-bold text-white mt-1">{contractCosts.length}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">合同总造价</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {formatMoney(contractCosts.reduce((sum, c) => sum + c.totalCost, 0))}
                  </p>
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
                  <p className="text-white/50 text-sm">固定价合同</p>
                  <p className="text-2xl font-bold text-green-400 mt-1">
                    {contractCosts.filter(c => c.pricingType === 'fixed').length}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">可调价合同</p>
                  <p className="text-2xl font-bold text-orange-400 mt-1">
                    {contractCosts.filter(c => c.pricingType === 'adjustable').length}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 项目列表 */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const projectContractCosts = getByProject(project.id);
            const totalCost = projectContractCosts.reduce((sum, c) => sum + c.totalCost, 0);
            const fixedCount = projectContractCosts.filter(c => c.pricingType === 'fixed').length;
            
            return (
              <Card 
                key={project.id} 
                className="bg-[#111118] border-white/10 hover:border-cyan-500/30 transition-all cursor-pointer"
                onClick={() => {
                  setSelectedProjectId(project.id);
                  setViewLevel('project');
                }}
              >
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
                    {project.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">关联合同数</span>
                      <Badge variant="secondary" className="bg-blue-500/10 text-blue-300 border-blue-500/20">
                        {projectContractCosts.length} 个
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">合同总造价</span>
                      <span className="text-cyan-400 font-medium">{formatMoney(totalCost)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">固定价合同</span>
                      <span className="text-green-400">{fixedCount} 个</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">可调价合同</span>
                      <span className="text-orange-400">{projectContractCosts.length - fixedCount} 个</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t border-white/10 pt-4">
                  <div className="w-full flex items-center justify-between text-sm text-white/60">
                    <span>进度款平均比例</span>
                    <span className="text-cyan-400">
                      {projectContractCosts.length > 0
                        ? `${(projectContractCosts.reduce((sum, c) => sum + c.progressPaymentRatio, 0) / projectContractCosts.length).toFixed(0)}%`
                        : '0%'}
                    </span>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {projects.length === 0 && (
          <div className="text-center py-16">
            <FileSpreadsheet className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-white/60 text-lg">暂无项目数据</p>
            <p className="text-white/40 text-sm mt-2">请先创建项目后再配置合同造价</p>
          </div>
        )}
      </div>
    );
  }

  // 2级：项目合同详情页
  if (viewLevel === 'project' && selectedProjectId) {
    const project = projects.find(p => p.id === selectedProjectId);
    const projectContracts = getByProject(selectedProjectId);
    const projectContractList = getProjectContracts(selectedProjectId);
    
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setViewLevel('overview')}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">{project?.name} - 合同造价</h1>
            <p className="text-white/50 text-sm mt-1">合同总造价：{formatMoney(projectContracts.reduce((sum, c) => sum + c.totalCost, 0))}</p>
          </div>
        </div>

        {/* 合同列表 */}
        <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-semibold">合同造价列表</h3>
              <Button size="sm" className="bg-cyan-500 hover:bg-cyan-600 text-white" onClick={() => handleOpenAdd(selectedProjectId)}>
                <Plus className="w-4 h-4 mr-2" />
                新增合同造价
              </Button>
            </div>
          </div>
          
          {projectContracts.length > 0 ? (
            <div className="divide-y divide-white/5">
              {projectContracts.map((contractCost) => {
                const contract = contracts.find(c => c.id === contractCost.contractId);
                return (
                  <div 
                    key={contractCost.id} 
                    className="p-4 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <FileText className="w-5 h-5 text-cyan-400" />
                          <span className="text-white font-medium">
                            {contract?.name || '未关联合同'}
                          </span>
                          <Badge className={`${contractCost.pricingType === 'fixed' 
                            ? 'bg-green-500/10 text-green-300 border-green-500/20' 
                            : 'bg-orange-500/10 text-orange-300 border-orange-500/20'
                          } text-xs`}>
                            {contractCost.pricingType === 'fixed' ? '固定价' : '可调价'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-6 text-sm text-white/50 mb-3">
                          <span>合同总造价：<span className="text-cyan-400">{formatMoney(contractCost.totalCost)}</span></span>
                          <span>进度款比例：<span className="text-white">{contractCost.progressPaymentRatio}%</span></span>
                          <span>付款节点：<span className="text-white">{contractCost.paymentNodes.length} 个</span></span>
                          {contractCost.signedAt && (
                            <span>签署日期：<span className="text-white">{contractCost.signedAt}</span></span>
                          )}
                        </div>
                        {/* 付款节点进度 */}
                        {contractCost.paymentNodes.length > 0 && (
                          <div className="mb-2">
                            <div className="flex items-center justify-between text-xs text-white/50 mb-1">
                              <span>付款进度</span>
                              <span>
                                已付 {contractCost.paymentNodes.filter(n => n.paid).length} / {contractCost.paymentNodes.length} 节点
                              </span>
                            </div>
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-cyan-500 transition-all"
                                style={{ width: `${(contractCost.paymentNodes.filter(n => n.paid).length / contractCost.paymentNodes.length) * 100}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="border-white/20 text-white hover:bg-white/10"
                          onClick={() => {
                            setSelectedContractCost(contractCost);
                            setViewLevel('detail');
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          详情
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/10"
                          onClick={() => handleOpenEdit(contractCost)}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          编辑
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="border-red-500/50 text-red-300 hover:bg-red-500/10"
                          onClick={() => {
                            if (confirm('确定删除此合同造价配置？')) {
                              deleteContractCost(contractCost.id);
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
              <FileSpreadsheet className="w-12 h-12 mx-auto text-white/20 mb-3" />
              <p className="text-white/60">暂无合同造价配置</p>
              <Button 
                variant="outline" 
                size="sm"
                className="mt-4 border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/10"
                onClick={() => handleOpenAdd(selectedProjectId)}
              >
                <Plus className="w-4 h-4 mr-2" />
                配置合同造价
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3级：合同造价详情页
  if (viewLevel === 'detail' && selectedContractCost) {
    const contract = contracts.find(c => c.id === selectedContractCost.contractId);
    const [showNodeForm, setShowNodeForm] = useState(false);
    const [newNodeData, setNewNodeData] = useState({
      nodeName: '',
      triggerCondition: '',
      paymentRatio: 0,
      dueDate: '',
      paid: false,
    });
    
    const handleAddNode = () => {
      if (!newNodeData.nodeName || !newNodeData.triggerCondition) {
        alert('请填写完整');
        return;
      }
      addPaymentNode(selectedContractCost.id, newNodeData);
      setNewNodeData({ nodeName: '', triggerCondition: '', paymentRatio: 0, dueDate: '', paid: false });
      setShowNodeForm(false);
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setViewLevel('project')}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">合同造价详情</h1>
            <p className="text-white/50 text-sm mt-1">{contract?.name || '未关联合同'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 基本信息 */}
          <Card className="bg-[#111118] border-white/10 lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                基本信息
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">关联合同</span>
                <span className="text-white font-medium text-right">{contract?.name || '未关联'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">合同金额</span>
                <span className="text-white font-medium">¥{contract?.amount || 0}万</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">合同总造价</span>
                <span className="text-xl font-bold text-cyan-400">{formatMoney(selectedContractCost.totalCost)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">价款形式</span>
                <Badge className={selectedContractCost.pricingType === 'fixed' 
                  ? 'bg-green-500/10 text-green-300 border-green-500/20' 
                  : 'bg-orange-500/10 text-orange-300 border-orange-500/20'
                }>
                  {selectedContractCost.pricingType === 'fixed' ? '固定价' : '可调价'}
                </Badge>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">进度款比例</span>
                <span className="text-white font-medium">{selectedContractCost.progressPaymentRatio}%</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">签署日期</span>
                <span className="text-white">{selectedContractCost.signedAt || '未签署'}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-white/50">创建时间</span>
                <span className="text-white">{new Date(selectedContractCost.createdAt).toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          {/* 付款节点配置 */}
          <Card className="bg-[#111118] border-white/10 lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-green-400" />
                付款节点配置
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* 添加节点表单 */}
                {showNodeForm && (
                  <div className="bg-white/5 rounded-lg p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-white/70 text-xs">节点名称</Label>
                        <Input
                          value={newNodeData.nodeName}
                          onChange={(e) => setNewNodeData({ ...newNodeData, nodeName: e.target.value })}
                          placeholder="如：预付款"
                          className="mt-1 bg-white/5 border-white/10 text-white"
                        />
                      </div>
                      <div>
                        <Label className="text-white/70 text-xs">支付比例（%）</Label>
                        <Input
                          type="number"
                          value={newNodeData.paymentRatio}
                          onChange={(e) => setNewNodeData({ ...newNodeData, paymentRatio: parseFloat(e.target.value) || 0 })}
                          placeholder="0"
                          className="mt-1 bg-white/5 border-white/10 text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-white/70 text-xs">触发条件</Label>
                      <Input
                        value={newNodeData.triggerCondition}
                        onChange={(e) => setNewNodeData({ ...newNodeData, triggerCondition: e.target.value })}
                        placeholder="如：合同签订后7日内"
                        className="mt-1 bg-white/5 border-white/10 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-white/70 text-xs">应支付日期</Label>
                      <Input
                        type="date"
                        value={newNodeData.dueDate}
                        onChange={(e) => setNewNodeData({ ...newNodeData, dueDate: e.target.value })}
                        className="mt-1 bg-white/5 border-white/10 text-white"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10" onClick={() => setShowNodeForm(false)}>
                        取消
                      </Button>
                      <Button size="sm" className="bg-cyan-500 hover:bg-cyan-600 text-white" onClick={handleAddNode}>
                        添加
                      </Button>
                    </div>
                  </div>
                )}

                {/* 节点列表 */}
                {selectedContractCost.paymentNodes.length > 0 ? (
                  <div className="space-y-2">
                    {selectedContractCost.paymentNodes.map((node, index) => (
                      <div key={node.id} className="bg-white/5 rounded-lg p-4 border border-white/5">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 text-xs flex items-center justify-center font-medium">
                                {index + 1}
                              </span>
                              <span className="text-white font-medium">{node.nodeName}</span>
                              <Badge className="bg-green-500/10 text-green-300 border-green-500/20 text-xs">
                                {node.paymentRatio}%
                              </Badge>
                              {node.paid && (
                                <Badge className="bg-blue-500/10 text-blue-300 border-blue-500/20 text-xs">
                                  已支付
                                </Badge>
                              )}
                            </div>
                            <p className="text-white/50 text-sm mb-1">
                              <span className="text-white/40">触发条件：</span>{node.triggerCondition}
                            </p>
                            {node.dueDate && (
                              <p className="text-white/50 text-sm">
                                <span className="text-white/40">应支付日期：</span>{node.dueDate}
                              </p>
                            )}
                            {node.paidAt && (
                              <p className="text-white/50 text-sm">
                                <span className="text-white/40">实际支付：</span>{node.paidAt}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="border-white/20 text-white hover:bg-white/10"
                              onClick={() => updatePaymentNode(selectedContractCost.id, node.id, { paid: !node.paid, paidAt: !node.paid ? new Date().toISOString().split('T')[0] : undefined })}
                            >
                              {node.paid ? <Clock className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="border-red-500/50 text-red-300 hover:bg-red-500/10"
                              onClick={() => deletePaymentNode(selectedContractCost.id, node.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-white/40">
                    <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>暂无付款节点配置</p>
                  </div>
                )}

                {/* 汇总统计 */}
                <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <PiggyBank className="w-5 h-5 text-cyan-400" />
                    <span className="text-cyan-300 font-medium">付款计划汇总</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-white/50">节点总数</span>
                      <p className="text-white font-semibold">{selectedContractCost.paymentNodes.length} 个</p>
                    </div>
                    <div>
                      <span className="text-white/50">总支付比例</span>
                      <p className="text-white font-semibold">{selectedContractCost.paymentNodes.reduce((sum, n) => sum + n.paymentRatio, 0).toFixed(1)}%</p>
                    </div>
                    <div>
                      <span className="text-white/50">已支付节点</span>
                      <p className="text-green-400 font-semibold">{selectedContractCost.paymentNodes.filter(n => n.paid).length} 个</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-between">
          <Button 
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10"
            onClick={() => handleOpenEdit(selectedContractCost)}
          >
            <Edit className="w-4 h-4 mr-2" />
            修改配置
          </Button>
          <Button 
            variant="outline"
            className="border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/10"
            onClick={() => setShowNodeForm(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            添加付款节点
          </Button>
        </div>
      </div>
    );
  }

  // 模态框内容
  const currentProject = projects.find(p => p.id === formData.projectId);
  const availableContracts = getProjectContracts(formData.projectId);
  
  return (
    <Modal 
      isOpen={isModalOpen} 
      onClose={() => {
        setIsModalOpen(false);
        setEditingContractCost(null);
      }}
      title={editingContractCost ? '编辑合同造价' : '新增合同造价'}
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
            disabled={!!editingContractCost}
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
          {availableContracts.length === 0 && formData.projectId && (
            <p className="text-orange-400 text-xs mt-1">该项目暂无合同，请先在合同审核模块添加合同</p>
          )}
        </div>

        <div>
          <Label className="text-white/70">合同总造价（万元）</Label>
          <Input
            type="number"
            value={formData.totalCost}
            onChange={(e) => setFormData({ ...formData, totalCost: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
            className="mt-1 bg-white/5 border-white/10 text-white"
          />
        </div>

        <div>
          <Label className="text-white/70">价款形式</Label>
          <div className="flex gap-4 mt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="pricingType"
                value="fixed"
                checked={formData.pricingType === 'fixed'}
                onChange={(e) => setFormData({ ...formData, pricingType: e.target.value as 'fixed' | 'adjustable' })}
                className="accent-cyan-500"
              />
              <span className="text-white">固定价</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="pricingType"
                value="adjustable"
                checked={formData.pricingType === 'adjustable'}
                onChange={(e) => setFormData({ ...formData, pricingType: e.target.value as 'fixed' | 'adjustable' })}
                className="accent-cyan-500"
              />
              <span className="text-white">可调价</span>
            </label>
          </div>
          <p className="text-white/40 text-xs mt-1">
            {formData.pricingType === 'fixed' ? '合同总价固定不变' : '合同总价可根据政策/材料价格调整'}
          </p>
        </div>

        <div>
          <Label className="text-white/70">进度款支付比例（%）</Label>
          <Input
            type="number"
            min="0"
            max="100"
            value={formData.progressPaymentRatio}
            onChange={(e) => setFormData({ ...formData, progressPaymentRatio: parseFloat(e.target.value) || 0 })}
            placeholder="80"
            className="mt-1 bg-white/5 border-white/10 text-white"
          />
        </div>

        <div>
          <Label className="text-white/70">签署日期</Label>
          <Input
            type="date"
            value={formData.signedAt}
            onChange={(e) => setFormData({ ...formData, signedAt: e.target.value })}
            className="mt-1 bg-white/5 border-white/10 text-white"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setIsModalOpen(false)}>
            取消
          </Button>
          <Button className="bg-cyan-500 hover:bg-cyan-600 text-white" onClick={handleSubmit}>
            {editingContractCost ? '保存修改' : '创建合同造价'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}