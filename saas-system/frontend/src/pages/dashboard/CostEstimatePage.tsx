import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Upload,
  FileText,
  TrendingUp,
  TrendingDown,
  Eye,
  Trash2,
  X,
  Loader2
} from 'lucide-react';
import {
  costEstimateStorage,
  generateId,
  formatAmount,
  formatPercent,
  getStatusText
} from '../../lib/costStorage';
import type { CostEstimate, EstimateFile } from '../../lib/costTypes';

// Modal Component
function Modal({ isOpen, onClose, children }: { isOpen: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-[#1a1a2e] border border-white/10 rounded-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
        {children}
      </motion.div>
    </div>
  );
}

export function CostEstimatePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedEstimate, setSelectedEstimate] = useState<CostEstimate | null>(null);
  const [estimates, setEstimates] = useState<CostEstimate[]>([]);

  const [formData, setFormData] = useState<Partial<CostEstimate>>({
    projectName: '',
    estimateDate: new Date().toISOString().split('T')[0],
    totalEstimate: 0,
    buildingArea: 0,
    grossProfitRate: 0,
    estimatedCost: 0,
    estimatedRevenue: 0,
    files: [],
    status: 'draft',
  });

  useEffect(() => {
    loadEstimates();
  }, []);

  const loadEstimates = () => {
    const data = costEstimateStorage.getAll();
    setEstimates(data);
  };

  const filteredEstimates = estimates.filter(e =>
    e.projectName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const unitPrice = formData.buildingArea && formData.totalEstimate
      ? (formData.totalEstimate * 10000 / formData.buildingArea)
      : 0;

    const newEstimate: CostEstimate = {
      id: generateId(),
      projectId: 'default',
      projectName: formData.projectName || '',
      estimateDate: formData.estimateDate || new Date().toISOString().split('T')[0],
      totalEstimate: formData.totalEstimate || 0,
      buildingArea: formData.buildingArea || 0,
      unitPrice: unitPrice,
      grossProfitRate: formData.grossProfitRate || 0,
      estimatedCost: formData.estimatedCost || 0,
      estimatedRevenue: formData.estimatedRevenue || 0,
      files: formData.files || [],
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    costEstimateStorage.add(newEstimate);
    loadEstimates();
    setShowCreateModal(false);
    setFormData({
      projectName: '',
      estimateDate: new Date().toISOString().split('T')[0],
      totalEstimate: 0,
      buildingArea: 0,
      grossProfitRate: 0,
      estimatedCost: 0,
      estimatedRevenue: 0,
      files: [],
      status: 'draft',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('确定删除此测算记录吗？')) {
      costEstimateStorage.delete(id);
      loadEstimates();
    }
  };

  const handleFileUpload = () => {
    const newFile: EstimateFile = {
      id: generateId(),
      name: `测算文件_${Date.now()}.xlsx`,
      type: 'excel',
      size: Math.floor(Math.random() * 1000000),
      uploadDate: new Date().toISOString(),
    };
    setFormData(prev => ({
      ...prev,
      files: [...(prev.files || []), newFile]
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-500/20 text-gray-400';
      case 'submitted': return 'bg-blue-500/20 text-blue-400';
      case 'approved': return 'bg-green-500/20 text-green-400';
      default: return 'bg-white/10 text-white/60';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/dashboard/cost')}
              className="text-white/40 hover:text-white transition-colors"
            >
              ← 返回
            </button>
            <h1 className="text-2xl font-bold text-white">前期成本测算管理</h1>
          </div>
          <p className="text-white/50 text-sm mt-1">成本测算文件归档、总价测算、毛利率分析</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          新增测算
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">测算总数</p>
          <p className="text-2xl font-bold text-white mt-1">{estimates.length}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">测算总价</p>
          <p className="text-2xl font-bold text-cyan-400 mt-1">
            {formatAmount(estimates.reduce((sum, e) => sum + e.totalEstimate, 0))}
          </p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">平均毛利率</p>
          <p className="text-2xl font-bold text-green-400 mt-1">
            {estimates.length > 0
              ? formatPercent(estimates.reduce((sum, e) => sum + e.grossProfitRate, 0) / estimates.length)
              : '0%'
            }
          </p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">平均单方造价</p>
          <p className="text-2xl font-bold text-purple-400 mt-1">
            {estimates.length > 0
              ? `¥${(estimates.reduce((sum, e) => sum + e.unitPrice, 0) / estimates.length).toFixed(0)}元/㎡`
              : '¥0 元/㎡'
            }
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
        <input
          type="text"
          placeholder="搜索项目名称..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500/50"
        />
      </div>

      {/* Table */}
      <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 text-white/60 text-sm">
          <div className="col-span-3">项目名称</div>
          <div className="col-span-2">测算日期</div>
          <div className="col-span-2">测算总价</div>
          <div className="col-span-2">建筑面积</div>
          <div className="col-span-1">毛利率</div>
          <div className="col-span-1">状态</div>
          <div className="col-span-1">操作</div>
        </div>

        {filteredEstimates.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-white/60">暂无测算数据</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-blue-400 hover:underline mt-2"
            >
              创建第一个测算
            </button>
          </div>
        ) : (
          filteredEstimates.map((estimate) => (
            <div
              key={estimate.id}
              className="grid grid-cols-12 gap-4 p-4 border-b border-white/5 hover:bg-white/5 transition-colors items-center"
            >
              <div className="col-span-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">{estimate.projectName}</p>
                    <p className="text-white/40 text-sm">单方：¥{estimate.unitPrice.toFixed(0)}元/㎡</p>
                  </div>
                </div>
              </div>
              <div className="col-span-2 text-white">{estimate.estimateDate}</div>
              <div className="col-span-2">
                <span className="text-cyan-400 font-medium">{formatAmount(estimate.totalEstimate)}</span>
              </div>
              <div className="col-span-2 text-white">{estimate.buildingArea.toLocaleString()}㎡</div>
              <div className="col-span-1">
                <span className={estimate.grossProfitRate >= 15 ? 'text-green-400' : 'text-orange-400'}>
                  {formatPercent(estimate.grossProfitRate)}
                </span>
              </div>
              <div className="col-span-1">
                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(estimate.status)}`}>
                  {getStatusText.estimate[estimate.status as keyof typeof getStatusText.estimate]}
                </span>
              </div>
              <div className="col-span-1 flex items-center gap-2">
                <button
                  onClick={() => setSelectedEstimate(estimate)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(estimate.id)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)}>
        <div className="p-6">
          <h2 className="text-xl font-bold text-white mb-6">新增成本测算</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white/60 text-sm mb-2">项目名称</label>
              <input
                type="text"
                value={formData.projectName}
                onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
                required
                placeholder="XX 项目成本测算"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/60 text-sm mb-2">测算日期</label>
                <input
                  type="date"
                  value={formData.estimateDate}
                  onChange={(e) => setFormData({ ...formData, estimateDate: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
                  required
                />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">建筑面积（㎡）</label>
                <input
                  type="number"
                  value={formData.buildingArea}
                  onChange={(e) => setFormData({ ...formData, buildingArea: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/60 text-sm mb-2">测算总价（万元）</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.totalEstimate}
                  onChange={(e) => setFormData({ ...formData, totalEstimate: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
                  required
                />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">毛利率（%）</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.grossProfitRate}
                  onChange={(e) => setFormData({ ...formData, grossProfitRate: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/60 text-sm mb-2">测算成本（万元）</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.estimatedCost}
                  onChange={(e) => setFormData({ ...formData, estimatedCost: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">测算收入（万元）</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.estimatedRevenue}
                  onChange={(e) => setFormData({ ...formData, estimatedRevenue: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
                />
              </div>
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">测算文件</label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleFileUpload}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  上传文件
                </button>
                {formData.files && formData.files.length > 0 && (
                  <span className="text-white/40 text-sm">{formData.files.length} 个文件</span>
                )}
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-medium transition-colors"
            >
              保存测算
            </button>
          </form>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!selectedEstimate} onClose={() => setSelectedEstimate(null)}>
        {selectedEstimate && (
          <div className="p-6">
            <h2 className="text-xl font-bold text-white mb-6">{selectedEstimate.projectName}</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">测算总价</p>
                  <p className="text-xl font-bold text-cyan-400">{formatAmount(selectedEstimate.totalEstimate)}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">建筑面积</p>
                  <p className="text-xl font-bold text-white">{selectedEstimate.buildingArea.toLocaleString()}㎡</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">单方造价</p>
                  <p className="text-xl font-bold text-purple-400">¥{selectedEstimate.unitPrice.toFixed(0)}元/㎡</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">毛利率</p>
                  <p className="text-xl font-bold text-green-400">{formatPercent(selectedEstimate.grossProfitRate)}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-white/10">
                <h3 className="text-white font-medium mb-2">测算文件</h3>
                {selectedEstimate.files && selectedEstimate.files.length > 0 ? (
                  <div className="space-y-2">
                    {selectedEstimate.files.map((file) => (
                      <div key={file.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                        <FileText className="w-5 h-5 text-blue-400" />
                        <div className="flex-1">
                          <p className="text-white text-sm">{file.name}</p>
                          <p className="text-white/40 text-xs">{new Date(file.uploadDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-white/40 text-sm">暂无文件</p>
                )}
              </div>
              <button
                onClick={() => setSelectedEstimate(null)}
                className="w-full bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}