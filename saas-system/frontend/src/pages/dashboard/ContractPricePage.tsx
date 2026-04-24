import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  FileText,
  Eye,
  Trash2,
  X,
  DollarSign,
  Percent,
  Calendar
} from 'lucide-react';
import {
  contractPriceStorage,
  generateId,
  formatAmount,
  formatPercent,
  getStatusText
} from '../../lib/costStorage';
import type { ContractPrice, PaymentNode } from '../../lib/costTypes';

function Modal({ isOpen, onClose, children }: { isOpen: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-[#1a1a2e] border border-white/10 rounded-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white">
          <X className="w-5 h-5" />
        </button>
        {children}
      </motion.div>
    </div>
  );
}

export function ContractPricePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedContract, setSelectedContract] = useState<ContractPrice | null>(null);
  const [contracts, setContracts] = useState<ContractPrice[]>([]);

  const [formData, setFormData] = useState<Partial<ContractPrice>>({
    projectName: '',
    contractNo: '',
    contractAmount: 0,
    fixedPrice: 0,
    adjustablePrice: 0,
    paymentMethod: 'progress',
    paymentNodes: [],
    status: 'draft',
  });

  useEffect(() => {
    loadContracts();
  }, []);

  const loadContracts = () => {
    const data = contractPriceStorage.getAll();
    setContracts(data);
  };

  const filteredContracts = contracts.filter(c =>
    c.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.contractNo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newContract: ContractPrice = {
      id: generateId(),
      projectId: 'default',
      projectName: formData.projectName || '',
      contractNo: formData.contractNo || '',
      contractAmount: formData.contractAmount || 0,
      fixedPrice: formData.fixedPrice || 0,
      adjustablePrice: formData.adjustablePrice || 0,
      priceAdjustmentMethod: formData.priceAdjustmentMethod || '',
      paymentMethod: formData.paymentMethod || 'progress',
      paymentNodes: formData.paymentNodes || [],
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    contractPriceStorage.add(newContract);
    loadContracts();
    setShowCreateModal(false);
    setFormData({
      projectName: '',
      contractNo: '',
      contractAmount: 0,
      fixedPrice: 0,
      adjustablePrice: 0,
      paymentMethod: 'progress',
      paymentNodes: [],
      status: 'draft',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('确定删除此合同吗？')) {
      contractPriceStorage.delete(id);
      loadContracts();
    }
  };

  const addPaymentNode = () => {
    const newNode: PaymentNode = {
      id: generateId(),
      stage: `阶段${formData.paymentNodes?.length || 0 + 1}`,
      percentage: 0,
      amount: 0,
      conditions: '',
    };
    setFormData(prev => ({
      ...prev,
      paymentNodes: [...(prev.paymentNodes || []), newNode]
    }));
  };

  const updatePaymentNode = (index: number, field: keyof PaymentNode, value: string | number) => {
    const nodes = [...(formData.paymentNodes || [])];
    nodes[index] = { ...nodes[index], [field]: value };
    setFormData(prev => ({ ...prev, paymentNodes: nodes }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-500/20 text-gray-400';
      case 'active': return 'bg-blue-500/20 text-blue-400';
      case 'completed': return 'bg-green-500/20 text-green-400';
      default: return 'bg-white/10 text-white/60';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/dashboard/cost')} className="text-white/40 hover:text-white transition-colors">← 返回</button>
            <h1 className="text-2xl font-bold text-white">合同造价与价款管理</h1>
          </div>
          <p className="text-white/50 text-sm mt-1">合同价款约定、计价方式、支付节点管理</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" />
          新增合同
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">合同总数</p>
          <p className="text-2xl font-bold text-white mt-1">{contracts.length}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">合同总价</p>
          <p className="text-2xl font-bold text-cyan-400 mt-1">{formatAmount(contracts.reduce((sum, c) => sum + c.contractAmount, 0))}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">固定总价</p>
          <p className="text-2xl font-bold text-green-400 mt-1">{formatAmount(contracts.reduce((sum, c) => sum + c.fixedPrice, 0))}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">可调总价</p>
          <p className="text-2xl font-bold text-purple-400 mt-1">{formatAmount(contracts.reduce((sum, c) => sum + c.adjustablePrice, 0))}</p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
        <input type="text" placeholder="搜索项目名称或合同编号..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500/50" />
      </div>

      <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 text-white/60 text-sm">
          <div className="col-span-3">项目名称</div>
          <div className="col-span-2">合同编号</div>
          <div className="col-span-2">合同金额</div>
          <div className="col-span-2">支付方式</div>
          <div className="col-span-1">状态</div>
          <div className="col-span-2">操作</div>
        </div>

        {filteredContracts.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-white/60">暂无合同数据</p>
            <button onClick={() => setShowCreateModal(true)} className="text-blue-400 hover:underline mt-2">创建第一个合同</button>
          </div>
        ) : (
          filteredContracts.map((contract) => (
            <div key={contract.id} className="grid grid-cols-12 gap-4 p-4 border-b border-white/5 hover:bg-white/5 transition-colors items-center">
              <div className="col-span-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">{contract.projectName}</p>
                    <p className="text-white/40 text-xs">固定：{formatAmount(contract.fixedPrice)}</p>
                  </div>
                </div>
              </div>
              <div className="col-span-2 text-white font-mono text-sm">{contract.contractNo}</div>
              <div className="col-span-2">
                <span className="text-cyan-400 font-medium">{formatAmount(contract.contractAmount)}</span>
              </div>
              <div className="col-span-2">
                <span className="text-white/60 text-sm">
                  {contract.paymentMethod === 'progress' ? '进度款' : contract.paymentMethod === 'lumpsum' ? '一次性' : '分期'}
                </span>
              </div>
              <div className="col-span-1">
                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(contract.status)}`}>
                  {getStatusText.contract[contract.status as keyof typeof getStatusText.contract]}
                </span>
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <button onClick={() => setSelectedContract(contract)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                  <Eye className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(contract.id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)}>
        <div className="p-6">
          <h2 className="text-xl font-bold text-white mb-6">新增合同</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/60 text-sm mb-2">项目名称</label>
                <input type="text" value={formData.projectName} onChange={(e) => setFormData({ ...formData, projectName: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" required placeholder="XX 项目" />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">合同编号</label>
                <input type="text" value={formData.contractNo} onChange={(e) => setFormData({ ...formData, contractNo: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" required placeholder="HT-2024-001" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-white/60 text-sm mb-2">合同金额 (万元)</label>
                <input type="number" step="0.01" value={formData.contractAmount} onChange={(e) => setFormData({ ...formData, contractAmount: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" required />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">固定总价 (万元)</label>
                <input type="number" step="0.01" value={formData.fixedPrice} onChange={(e) => setFormData({ ...formData, fixedPrice: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">可调总价 (万元)</label>
                <input type="number" step="0.01" value={formData.adjustablePrice} onChange={(e) => setFormData({ ...formData, adjustablePrice: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" />
              </div>
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">价格调整方式</label>
              <input type="text" value={formData.priceAdjustmentMethod} onChange={(e) => setFormData({ ...formData, priceAdjustmentMethod: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" placeholder="如：材料价格波动±5% 时调整" />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">支付方式</label>
              <select value={formData.paymentMethod} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as any })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50">
                <option value="progress">进度款</option>
                <option value="lumpsum">一次性支付</option>
                <option value="installment">分期支付</option>
              </select>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-white/60 text-sm">支付节点</label>
                <button type="button" onClick={addPaymentNode} className="text-blue-400 hover:underline text-sm">+ 添加节点</button>
              </div>
              {formData.paymentNodes && formData.paymentNodes.length > 0 ? (
                <div className="space-y-2">
                  {formData.paymentNodes.map((node, index) => (
                    <div key={node.id} className="grid grid-cols-12 gap-2 items-center">
                      <input type="text" value={node.stage} onChange={(e) => updatePaymentNode(index, 'stage', e.target.value)} className="col-span-3 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" placeholder="阶段名称" />
                      <input type="number" step="0.1" value={node.percentage} onChange={(e) => updatePaymentNode(index, 'percentage', Number(e.target.value))} className="col-span-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" placeholder="比例%" />
                      <input type="number" step="0.01" value={node.amount} onChange={(e) => updatePaymentNode(index, 'amount', Number(e.target.value))} className="col-span-3 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" placeholder="金额 (万)" />
                      <input type="text" value={node.conditions} onChange={(e) => updatePaymentNode(index, 'conditions', e.target.value)} className="col-span-4 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" placeholder="支付条件" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-white/40 text-sm">暂无支付节点</p>
              )}
            </div>
            <button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-medium transition-colors">保存合同</button>
          </form>
        </div>
      </Modal>

      <Modal isOpen={!!selectedContract} onClose={() => setSelectedContract(null)}>
        {selectedContract && (
          <div className="p-6">
            <h2 className="text-xl font-bold text-white mb-6">{selectedContract.projectName}</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">合同编号</p>
                  <p className="text-lg font-bold text-white font-mono">{selectedContract.contractNo}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">合同金额</p>
                  <p className="text-lg font-bold text-cyan-400">{formatAmount(selectedContract.contractAmount)}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">固定总价</p>
                  <p className="text-lg font-bold text-green-400">{formatAmount(selectedContract.fixedPrice)}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">可调总价</p>
                  <p className="text-lg font-bold text-purple-400">{formatAmount(selectedContract.adjustablePrice)}</p>
                </div>
              </div>
              {selectedContract.priceAdjustmentMethod && (
                <div className="pt-4 border-t border-white/10">
                  <h3 className="text-white font-medium mb-2">价格调整方式</h3>
                  <p className="text-white/60 text-sm">{selectedContract.priceAdjustmentMethod}</p>
                </div>
              )}
              {selectedContract.paymentNodes && selectedContract.paymentNodes.length > 0 && (
                <div className="pt-4 border-t border-white/10">
                  <h3 className="text-white font-medium mb-3">支付节点</h3>
                  <div className="space-y-2">
                    {selectedContract.paymentNodes.map((node) => (
                      <div key={node.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                        <div>
                          <p className="text-white text-sm font-medium">{node.stage}</p>
                          <p className="text-white/40 text-xs">{node.conditions}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-cyan-400 font-medium">{formatPercent(node.percentage)}</p>
                          <p className="text-white/60 text-xs">{formatAmount(node.amount)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <button onClick={() => setSelectedContract(null)} className="w-full bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg transition-colors">关闭</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}