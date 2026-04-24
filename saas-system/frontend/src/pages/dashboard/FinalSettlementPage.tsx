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
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';
import {
  finalSettlementStorage,
  generateId,
  formatAmount,
  formatPercent,
  getStatusText
} from '../../lib/costStorage';
import type { FinalSettlement, SettlementDoc } from '../../lib/costTypes';

function Modal({ isOpen, onClose, children }: { isOpen: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-[#1a1a2e] border border-white/10 rounded-xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-auto"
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

export function FinalSettlementPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSettlement, setSelectedSettlement] = useState<FinalSettlement | null>(null);
  const [settlements, setSettlements] = useState<FinalSettlement[]>([]);

  const [formData, setFormData] = useState<Partial<FinalSettlement>>({
    projectName: '',
    settlementAmount: 0,
    contractAmount: 0,
    adjustmentAmount: 0,
    paidAmount: 0,
    warrantyAmount: 0,
    warrantyRate: 3,
    documents: [],
    status: 'draft',
  });

  useEffect(() => {
    loadSettlements();
  }, []);

  const loadSettlements = () => {
    const data = finalSettlementStorage.getAll();
    setSettlements(data);
  };

  const filteredSettlements = settlements.filter(s =>
    s.projectName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSettlement: FinalSettlement = {
      id: generateId(),
      projectId: 'default',
      projectName: formData.projectName || '',
      settlementAmount: formData.settlementAmount || 0,
      contractAmount: formData.contractAmount || 0,
      adjustmentAmount: formData.adjustmentAmount || 0,
      paidAmount: formData.paidAmount || 0,
      warrantyAmount: formData.warrantyAmount || 0,
      warrantyRate: formData.warrantyRate || 3,
      auditResult: formData.auditResult || '',
      documents: formData.documents || [],
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    finalSettlementStorage.add(newSettlement);
    loadSettlements();
    setShowCreateModal(false);
    setFormData({
      projectName: '',
      settlementAmount: 0,
      contractAmount: 0,
      adjustmentAmount: 0,
      paidAmount: 0,
      warrantyAmount: 0,
      warrantyRate: 3,
      documents: [],
      status: 'draft',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('确定删除此结算记录吗？')) {
      finalSettlementStorage.delete(id);
      loadSettlements();
    }
  };

  const addDocument = () => {
    const newDoc: SettlementDoc = {
      id: generateId(),
      name: `结算文件_${Date.now()}.pdf`,
      type: 'other',
      size: Math.floor(Math.random() * 5000000),
      uploadDate: new Date().toISOString(),
    };
    setFormData(prev => ({ ...prev, documents: [...(prev.documents || []), newDoc] }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-500/20 text-gray-400';
      case 'submitted': return 'bg-blue-500/20 text-blue-400';
      case 'auditing': return 'bg-orange-500/20 text-orange-400';
      case 'confirmed': return 'bg-green-500/20 text-green-400';
      case 'paid': return 'bg-purple-500/20 text-purple-400';
      default: return 'bg-white/10 text-white/60';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/dashboard/cost')} className="text-white/40 hover:text-white transition-colors">← 返回</button>
            <h1 className="text-2xl font-bold text-white">竣工结算闭环</h1>
          </div>
          <p className="text-white/50 text-sm mt-1">结算书编制、审计对审、尾款支付、质保金管理</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" />
          新增结算
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">结算总数</p>
          <p className="text-2xl font-bold text-white mt-1">{settlements.length}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">结算总额</p>
          <p className="text-2xl font-bold text-cyan-400 mt-1">{formatAmount(settlements.reduce((sum, s) => sum + s.settlementAmount, 0))}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">已支付金额</p>
          <p className="text-2xl font-bold text-green-400 mt-1">{formatAmount(settlements.reduce((sum, s) => sum + s.paidAmount, 0))}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">质保金总额</p>
          <p className="text-2xl font-bold text-purple-400 mt-1">{formatAmount(settlements.reduce((sum, s) => sum + s.warrantyAmount, 0))}</p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
        <input type="text" placeholder="搜索项目名称..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500/50" />
      </div>

      <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 text-white/60 text-sm">
          <div className="col-span-3">项目名称</div>
          <div className="col-span-2">合同金额</div>
          <div className="col-span-2">结算金额</div>
          <div className="col-span-2">已支付金额</div>
          <div className="col-span-1">状态</div>
          <div className="col-span-2">操作</div>
        </div>

        {filteredSettlements.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-white/60">暂无结算数据</p>
            <button onClick={() => setShowCreateModal(true)} className="text-blue-400 hover:underline mt-2">创建第一个结算</button>
          </div>
        ) : (
          filteredSettlements.map((settlement) => (
            <div key={settlement.id} className="grid grid-cols-12 gap-4 p-4 border-b border-white/5 hover:bg-white/5 transition-colors items-center">
              <div className="col-span-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">{settlement.projectName}</p>
                    <p className="text-white/40 text-xs">调整：{formatAmount(settlement.adjustmentAmount)}</p>
                  </div>
                </div>
              </div>
              <div className="col-span-2">
                <span className="text-white/80">{formatAmount(settlement.contractAmount)}</span>
              </div>
              <div className="col-span-2">
                <span className="text-cyan-400 font-medium">{formatAmount(settlement.settlementAmount)}</span>
              </div>
              <div className="col-span-2">
                <span className="text-green-400">{formatAmount(settlement.paidAmount)}</span>
              </div>
              <div className="col-span-1">
                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(settlement.status)}`}>
                  {getStatusText.settlement[settlement.status as keyof typeof getStatusText.settlement]}
                </span>
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <button onClick={() => setSelectedSettlement(settlement)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                  <Eye className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(settlement.id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)}>
        <div className="p-6">
          <h2 className="text-xl font-bold text-white mb-6">新增竣工结算</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white/60 text-sm mb-2">项目名称</label>
              <input type="text" value={formData.projectName} onChange={(e) => setFormData({ ...formData, projectName: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" required placeholder="XX 项目" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/60 text-sm mb-2">合同金额 (万元)</label>
                <input type="number" step="0.01" value={formData.contractAmount} onChange={(e) => setFormData({ ...formData, contractAmount: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" required />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">调整金额 (万元)</label>
                <input type="number" step="0.01" value={formData.adjustmentAmount} onChange={(e) => setFormData({ ...formData, adjustmentAmount: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/60 text-sm mb-2">结算金额 (万元)</label>
                <input type="number" step="0.01" value={formData.settlementAmount} onChange={(e) => setFormData({ ...formData, settlementAmount: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" required />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">已支付金额 (万元)</label>
                <input type="number" step="0.01" value={formData.paidAmount} onChange={(e) => setFormData({ ...formData, paidAmount: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/60 text-sm mb-2">质保金比例 (%)</label>
                <input type="number" step="0.1" value={formData.warrantyRate} onChange={(e) => setFormData({ ...formData, warrantyRate: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">质保金金额 (万元)</label>
                <input type="number" step="0.01" value={formData.warrantyAmount} onChange={(e) => setFormData({ ...formData, warrantyAmount: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" />
              </div>
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">审计结果</label>
              <textarea value={formData.auditResult} onChange={(e) => setFormData({ ...formData, auditResult: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50 h-20 resize-none" placeholder="审计结论..." />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-white/60 text-sm">结算文件</label>
                <button type="button" onClick={addDocument} className="text-blue-400 hover:underline text-sm">+ 添加文件</button>
              </div>
              {formData.documents && formData.documents.length > 0 ? (
                <div className="space-y-2">
                  {formData.documents.map((doc) => (
                    <div key={doc.id} className="flex items-center gap-3 p-2 bg-white/5 rounded-lg">
                      <FileText className="w-4 h-4 text-blue-400" />
                      <span className="text-white text-sm flex-1">{doc.name}</span>
                      <span className="text-white/40 text-xs">{new Date(doc.uploadDate).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-white/40 text-sm">暂无文件</p>
              )}
            </div>
            <button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-medium transition-colors">保存结算</button>
          </form>
        </div>
      </Modal>

      <Modal isOpen={!!selectedSettlement} onClose={() => setSelectedSettlement(null)}>
        {selectedSettlement && (
          <div className="p-6">
            <h2 className="text-xl font-bold text-white mb-6">{selectedSettlement.projectName}</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">合同金额</p>
                  <p className="text-xl font-bold text-white">{formatAmount(selectedSettlement.contractAmount)}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">调整金额</p>
                  <p className="text-xl font-bold text-orange-400">{formatAmount(selectedSettlement.adjustmentAmount)}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">结算金额</p>
                  <p className="text-xl font-bold text-cyan-400">{formatAmount(selectedSettlement.settlementAmount)}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">已支付金额</p>
                  <p className="text-xl font-bold text-green-400">{formatAmount(selectedSettlement.paidAmount)}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">质保金比例</p>
                  <p className="text-xl font-bold text-purple-400">{formatPercent(selectedSettlement.warrantyRate)}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">质保金金额</p>
                  <p className="text-xl font-bold text-purple-400">{formatAmount(selectedSettlement.warrantyAmount)}</p>
                </div>
              </div>
              {selectedSettlement.auditResult && (
                <div className="pt-4 border-t border-white/10">
                  <h3 className="text-white font-medium mb-2">审计结果</h3>
                  <p className="text-white/60 text-sm">{selectedSettlement.auditResult}</p>
                </div>
              )}
              {selectedSettlement.documents && selectedSettlement.documents.length > 0 && (
                <div className="pt-4 border-t border-white/10">
                  <h3 className="text-white font-medium mb-3">结算文件</h3>
                  <div className="space-y-2">
                    {selectedSettlement.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                        <FileText className="w-5 h-5 text-blue-400" />
                        <div className="flex-1">
                          <p className="text-white text-sm">{doc.name}</p>
                          <p className="text-white/40 text-xs">{new Date(doc.uploadDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <button onClick={() => setSelectedSettlement(null)} className="w-full bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg transition-colors">关闭</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}