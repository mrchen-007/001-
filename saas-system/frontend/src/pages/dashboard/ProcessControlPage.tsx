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
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import {
  processControlStorage,
  generateId,
  formatAmount,
  formatPercent,
  getStatusText
} from '../../lib/costStorage';
import type { ProcessControl, DesignChange, SiteVisa } from '../../lib/costTypes';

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

export function ProcessControlPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ProcessControl | null>(null);
  const [records, setRecords] = useState<ProcessControl[]>([]);

  const [formData, setFormData] = useState<Partial<ProcessControl>>({
    projectName: '',
    progressAmount: 0,
    progressPercentage: 0,
    designChanges: [],
    siteVisas: [],
    materialAdjustments: [],
    status: 'pending',
  });

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = () => {
    const data = processControlStorage.getAll();
    setRecords(data);
  };

  const filteredRecords = records.filter(r =>
    r.projectName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: ProcessControl = {
      id: generateId(),
      projectId: 'default',
      projectName: formData.projectName || '',
      progressAmount: formData.progressAmount || 0,
      progressPercentage: formData.progressPercentage || 0,
      auditAmount: formData.auditAmount || 0,
      designChanges: formData.designChanges || [],
      siteVisas: formData.siteVisas || [],
      materialAdjustments: formData.materialAdjustments || [],
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    processControlStorage.add(newRecord);
    loadRecords();
    setShowCreateModal(false);
    setFormData({
      projectName: '',
      progressAmount: 0,
      progressPercentage: 0,
      designChanges: [],
      siteVisas: [],
      materialAdjustments: [],
      status: 'pending',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('确定删除此管控记录吗？')) {
      processControlStorage.delete(id);
      loadRecords();
    }
  };

  const addDesignChange = () => {
    const newChange: DesignChange = {
      id: generateId(),
      name: `变更${formData.designChanges?.length || 0 + 1}`,
      description: '',
      costImpact: 0,
      status: 'pending',
    };
    setFormData(prev => ({ ...prev, designChanges: [...(prev.designChanges || []), newChange] }));
  };

  const addSiteVisa = () => {
    const newVisa: SiteVisa = {
      id: generateId(),
      name: `签证${formData.siteVisas?.length || 0 + 1}`,
      description: '',
      costImpact: 0,
      status: 'pending',
    };
    setFormData(prev => ({ ...prev, siteVisas: [...(prev.siteVisas || []), newVisa] }));
  };

  const updateDesignChange = (index: number, field: keyof DesignChange, value: string | number) => {
    const changes = [...(formData.designChanges || [])];
    changes[index] = { ...changes[index], [field]: value };
    setFormData(prev => ({ ...prev, designChanges: changes }));
  };

  const updateSiteVisa = (index: number, field: keyof SiteVisa, value: string | number) => {
    const visas = [...(formData.siteVisas || [])];
    visas[index] = { ...visas[index], [field]: value };
    setFormData(prev => ({ ...prev, siteVisas: visas }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-500/20 text-orange-400';
      case 'approved': return 'bg-green-500/20 text-green-400';
      case 'rejected': return 'bg-red-500/20 text-red-400';
      default: return 'bg-white/10 text-white/60';
    }
  };

  const totalChangeCost = (changes: DesignChange[]) => changes.reduce((sum, c) => sum + c.costImpact, 0);
  const totalVisaCost = (visas: SiteVisa[]) => visas.reduce((sum, v) => sum + v.costImpact, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/dashboard/cost')} className="text-white/40 hover:text-white transition-colors">← 返回</button>
            <h1 className="text-2xl font-bold text-white">过程造价管控</h1>
          </div>
          <p className="text-white/50 text-sm mt-1">设计变更、现场签证、进度款申报、材料调差</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" />
          新增管控
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">管控记录</p>
          <p className="text-2xl font-bold text-white mt-1">{records.length}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">进度款总额</p>
          <p className="text-2xl font-bold text-cyan-400 mt-1">{formatAmount(records.reduce((sum, r) => sum + r.progressAmount, 0))}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">变更签证总额</p>
          <p className="text-2xl font-bold text-orange-400 mt-1">
            {formatAmount(records.reduce((sum, r) => sum + totalChangeCost(r.designChanges) + totalVisaCost(r.siteVisas), 0))}
          </p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <p className="text-white/40 text-sm">待审核</p>
          <p className="text-2xl font-bold text-orange-400 mt-1">{records.filter(r => r.status === 'pending').length}</p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
        <input type="text" placeholder="搜索项目名称..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white placeholder:text-white/40 focus:outline-none focus:border-blue-500/50" />
      </div>

      <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 text-white/60 text-sm">
          <div className="col-span-3">项目名称</div>
          <div className="col-span-2">进度金额</div>
          <div className="col-span-2">进度比例</div>
          <div className="col-span-2">变更签证</div>
          <div className="col-span-1">状态</div>
          <div className="col-span-2">操作</div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-white/60">暂无管控数据</p>
            <button onClick={() => setShowCreateModal(true)} className="text-blue-400 hover:underline mt-2">创建第一个管控记录</button>
          </div>
        ) : (
          filteredRecords.map((record) => (
            <div key={record.id} className="grid grid-cols-12 gap-4 p-4 border-b border-white/5 hover:bg-white/5 transition-colors items-center">
              <div className="col-span-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">{record.projectName}</p>
                    <p className="text-white/40 text-xs">变更：{record.designChanges.length} | 签证：{record.siteVisas.length}</p>
                  </div>
                </div>
              </div>
              <div className="col-span-2">
                <span className="text-cyan-400 font-medium">{formatAmount(record.progressAmount)}</span>
              </div>
              <div className="col-span-2">
                <span className="text-white/80">{formatPercent(record.progressPercentage)}</span>
              </div>
              <div className="col-span-2">
                <span className="text-orange-400">{formatAmount(totalChangeCost(record.designChanges) + totalVisaCost(record.siteVisas))}</span>
              </div>
              <div className="col-span-1">
                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(record.status)}`}>
                  {getStatusText.process[record.status as keyof typeof getStatusText.process]}
                </span>
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <button onClick={() => setSelectedRecord(record)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                  <Eye className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(record.id)} className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)}>
        <div className="p-6">
          <h2 className="text-xl font-bold text-white mb-6">新增过程管控</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white/60 text-sm mb-2">项目名称</label>
              <input type="text" value={formData.projectName} onChange={(e) => setFormData({ ...formData, projectName: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" required placeholder="XX 项目" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/60 text-sm mb-2">进度金额 (万元)</label>
                <input type="number" step="0.01" value={formData.progressAmount} onChange={(e) => setFormData({ ...formData, progressAmount: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" required />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">进度比例 (%)</label>
                <input type="number" step="0.1" value={formData.progressPercentage} onChange={(e) => setFormData({ ...formData, progressPercentage: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50" required />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-white/60 text-sm">设计变更</label>
                <button type="button" onClick={addDesignChange} className="text-blue-400 hover:underline text-sm">+ 添加变更</button>
              </div>
              {formData.designChanges && formData.designChanges.length > 0 ? (
                <div className="space-y-2">
                  {formData.designChanges.map((change, index) => (
                    <div key={change.id} className="grid grid-cols-12 gap-2 items-center">
                      <input type="text" value={change.name} onChange={(e) => updateDesignChange(index, 'name', e.target.value)} className="col-span-4 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" placeholder="变更名称" />
                      <input type="text" value={change.description} onChange={(e) => updateDesignChange(index, 'description', e.target.value)} className="col-span-4 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" placeholder="变更说明" />
                      <input type="number" step="0.01" value={change.costImpact} onChange={(e) => updateDesignChange(index, 'costImpact', Number(e.target.value))} className="col-span-3 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" placeholder="影响金额 (万)" />
                      <select value={change.status} onChange={(e) => updateDesignChange(index, 'status', e.target.value)} className="col-span-1 bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                        <option value="pending">待审</option>
                        <option value="approved">通过</option>
                        <option value="rejected">拒绝</option>
                      </select>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-white/40 text-sm">暂无设计变更</p>
              )}
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-white/60 text-sm">现场签证</label>
                <button type="button" onClick={addSiteVisa} className="text-blue-400 hover:underline text-sm">+ 添加签证</button>
              </div>
              {formData.siteVisas && formData.siteVisas.length > 0 ? (
                <div className="space-y-2">
                  {formData.siteVisas.map((visa, index) => (
                    <div key={visa.id} className="grid grid-cols-12 gap-2 items-center">
                      <input type="text" value={visa.name} onChange={(e) => updateSiteVisa(index, 'name', e.target.value)} className="col-span-4 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" placeholder="签证名称" />
                      <input type="text" value={visa.description} onChange={(e) => updateSiteVisa(index, 'description', e.target.value)} className="col-span-4 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" placeholder="签证说明" />
                      <input type="number" step="0.01" value={visa.costImpact} onChange={(e) => updateSiteVisa(index, 'costImpact', Number(e.target.value))} className="col-span-3 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" placeholder="影响金额 (万)" />
                      <select value={visa.status} onChange={(e) => updateSiteVisa(index, 'status', e.target.value)} className="col-span-1 bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                        <option value="pending">待审</option>
                        <option value="approved">通过</option>
                        <option value="rejected">拒绝</option>
                      </select>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-white/40 text-sm">暂无现场签证</p>
              )}
            </div>
            <button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-medium transition-colors">保存管控记录</button>
          </form>
        </div>
      </Modal>

      <Modal isOpen={!!selectedRecord} onClose={() => setSelectedRecord(null)}>
        {selectedRecord && (
          <div className="p-6">
            <h2 className="text-xl font-bold text-white mb-6">{selectedRecord.projectName}</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">进度金额</p>
                  <p className="text-xl font-bold text-cyan-400">{formatAmount(selectedRecord.progressAmount)}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">进度比例</p>
                  <p className="text-xl font-bold text-white">{formatPercent(selectedRecord.progressPercentage)}</p>
                </div>
              </div>
              {selectedRecord.designChanges && selectedRecord.designChanges.length > 0 && (
                <div className="pt-4 border-t border-white/10">
                  <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-orange-400" />
                    设计变更 ({selectedRecord.designChanges.length})
                  </h3>
                  <div className="space-y-2">
                    {selectedRecord.designChanges.map((change) => (
                      <div key={change.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                        <div>
                          <p className="text-white text-sm font-medium">{change.name}</p>
                          <p className="text-white/40 text-xs">{change.description}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(change.status)}`}>
                            {getStatusText.change[change.status as keyof typeof getStatusText.change]}
                          </span>
                          <span className="text-orange-400 font-medium">{formatAmount(change.costImpact)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selectedRecord.siteVisas && selectedRecord.siteVisas.length > 0 && (
                <div className="pt-4 border-t border-white/10">
                  <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    现场签证 ({selectedRecord.siteVisas.length})
                  </h3>
                  <div className="space-y-2">
                    {selectedRecord.siteVisas.map((visa) => (
                      <div key={visa.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                        <div>
                          <p className="text-white text-sm font-medium">{visa.name}</p>
                          <p className="text-white/40 text-xs">{visa.description}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(visa.status)}`}>
                            {getStatusText.visa[visa.status as keyof typeof getStatusText.visa]}
                          </span>
                          <span className="text-green-400 font-medium">{formatAmount(visa.costImpact)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <button onClick={() => setSelectedRecord(null)} className="w-full bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg transition-colors">关闭</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}