import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  AlertTriangle, 
  Clock,
  Search,
  Filter,
  Eye,
  Download,
  X,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useContracts } from '@/hooks/useContracts';
import type { Contract } from '@/lib/types';

const statusConfig = {
  draft: { label: '草稿', color: 'bg-gray-500', icon: FileText },
  pending: { label: '审核中', color: 'bg-orange-500', icon: Clock },
  approved: { label: '已通过', color: 'bg-green-500', icon: CheckCircle },
  rejected: { label: '已驳回', color: 'bg-red-500', icon: AlertTriangle },
};

const riskLevels = [
  { min: 80, label: '低风险', color: 'text-green-400', bgColor: 'bg-green-500' },
  { min: 60, label: '中风险', color: 'text-orange-400', bgColor: 'bg-orange-500' },
  { min: 0, label: '高风险', color: 'text-red-400', bgColor: 'bg-red-500' },
];

function getRiskLevel(score: number) {
  return riskLevels.find(level => score >= level.min) || riskLevels[2];
}

// Custom Modal Component
function Modal({ isOpen, onClose, children }: { isOpen: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!isOpen) return null;
  
  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      
      {/* Modal Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-[#1a1a2e] border border-white/10 rounded-xl max-w-2xl w-[90%] max-h-[80vh] overflow-y-auto z-[101]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors z-[102]"
        >
          <X className="w-5 h-5" />
        </button>
        
        {children}
      </motion.div>
    </div>
  );
}

export default function Contracts() {
  const { contracts, loading, deleteContract } = useContracts();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = contract.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         contract.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || contract.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 2000);
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定删除此合同吗？')) {
      await deleteContract(id);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white/60">加载中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">合同审核</h1>
          <p className="text-white/50 text-sm mt-1">AI智能识别合同风险条款</p>
        </div>
        <Button className="bg-cyan-500 hover:bg-cyan-600 text-white">
          <Upload className="w-4 h-4 mr-2" />
          上传合同
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: '总合同数', value: contracts.length.toString(), change: '+12' },
          { label: '待审核', value: contracts.filter(c => c.status === 'pending').length.toString(), change: '+3' },
          { label: '本月通过', value: contracts.filter(c => c.status === 'approved').length.toString(), change: '+8' },
          { label: '平均风险分', value: contracts.length > 0 ? Math.round(contracts.reduce((sum, c) => sum + (c.riskScore || 0), 0) / contracts.length).toString() : '0', change: '+5' },
        ].map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-[#111118] rounded-xl p-4 border border-white/10"
          >
            <p className="text-white/50 text-sm">{stat.label}</p>
            <div className="flex items-end gap-2 mt-1">
              <span className="text-2xl font-bold text-white">{stat.value}</span>
              <span className="text-green-400 text-sm">{stat.change}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="搜索合同名称或编号..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-white/40" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500/50"
          >
            <option value="all">全部状态</option>
            <option value="approved">已通过</option>
            <option value="pending">审核中</option>
            <option value="rejected">已驳回</option>
            <option value="draft">草稿</option>
          </select>
        </div>
      </div>

      {/* Contracts List */}
      <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 text-white/60 text-sm">
          <div className="col-span-4">合同信息</div>
          <div className="col-span-2">合同金额</div>
          <div className="col-span-2">风险评分</div>
          <div className="col-span-2">状态</div>
          <div className="col-span-2">操作</div>
        </div>
        
        {filteredContracts.map((contract, index) => {
          const status = statusConfig[contract.status as keyof typeof statusConfig];
          const StatusIcon = status.icon;
          const riskLevel = getRiskLevel(contract.riskScore || 0);
          
          return (
            <motion.div
              key={contract.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="grid grid-cols-12 gap-4 p-4 border-b border-white/5 hover:bg-white/5 transition-colors items-center"
            >
              <div className="col-span-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">{contract.name}</p>
                    <p className="text-white/40 text-sm">{contract.code} · {contract.type}</p>
                  </div>
                </div>
              </div>
              
              <div className="col-span-2">
                <p className="text-white font-medium">¥{contract.amount}万</p>
                <p className="text-white/40 text-sm">{contract.signedDate || '未签署'}</p>
              </div>
              
              <div className="col-span-2">
                {contract.riskScore !== undefined ? (
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`font-medium ${riskLevel.color}`}>{contract.riskScore}分</span>
                      <span className="text-white/40 text-sm">{riskLevel.label}</span>
                    </div>
                    <Progress 
                      value={contract.riskScore} 
                      className="h-1.5 mt-1 bg-white/10"
                    />
                  </div>
                ) : (
                  <button 
                    onClick={handleAnalyze}
                    className="text-cyan-400 text-sm hover:underline"
                  >
                    {isAnalyzing ? '分析中...' : 'AI分析'}
                  </button>
                )}
              </div>
              
              <div className="col-span-2">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${status.color} w-fit`}>
                  <StatusIcon className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">{status.label}</span>
                </div>
              </div>
              
              <div className="col-span-2 flex items-center gap-2">
                <button 
                  onClick={() => setSelectedContract(contract)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(contract.id)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filteredContracts.length === 0 && !loading && (
        <div className="text-center py-16">
          <FileText className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-white/60 text-lg">暂无合同数据</p>
          <p className="text-white/40 text-sm mt-2">点击"上传合同"添加</p>
        </div>
      )}

      {/* Contract Detail Modal */}
      <AnimatePresence>
        {selectedContract && (
          <Modal isOpen={!!selectedContract} onClose={() => setSelectedContract(null)}>
            <div className="p-6">
              <h2 className="text-xl font-bold text-white mb-6 pr-12">合同详情</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                    <FileText className="w-7 h-7 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{selectedContract.name}</h3>
                    <p className="text-white/60">{selectedContract.code}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white/40 text-sm">合同金额</p>
                    <p className="text-xl font-bold text-white">¥{selectedContract.amount}万</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white/40 text-sm">签约日期</p>
                    <p className="text-xl font-bold text-white">{selectedContract.signedDate || '未签署'}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white/40 text-sm">合同类型</p>
                    <p className="text-xl font-bold text-white">{selectedContract.type}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white/40 text-sm">关联项目</p>
                    <p className="text-xl font-bold text-white">{selectedContract.projectId || '未关联'}</p>
                  </div>
                </div>

                {selectedContract.riskScore !== undefined && (
                  <div className="bg-white/5 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-white font-medium">AI风险分析</h4>
                      <span className={`px-2 py-1 rounded-full text-xs ${getRiskLevel(selectedContract.riskScore).bgColor} text-white`}>
                        {getRiskLevel(selectedContract.riskScore).label}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-green-400 text-sm">
                        <CheckCircle className="w-4 h-4" />
                        <span>付款条款清晰明确</span>
                      </div>
                      <div className="flex items-center gap-2 text-green-400 text-sm">
                        <CheckCircle className="w-4 h-4" />
                        <span>违约责任界定清楚</span>
                      </div>
                      <div className="flex items-center gap-2 text-orange-400 text-sm">
                        <AlertTriangle className="w-4 h-4" />
                        <span>建议增加变更条款</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button 
                    className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white"
                    onClick={() => alert('下载合同功能')}
                  >
                    下载合同
                  </Button>
                  {selectedContract.status === 'pending' && (
                    <>
                      <Button 
                        variant="outline" 
                        className="flex-1 border-green-500 text-green-500 hover:bg-green-500/10"
                        onClick={() => alert('合同已通过')}
                      >
                        通过
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1 border-red-500 text-red-500 hover:bg-red-500/10"
                        onClick={() => alert('合同已驳回')}
                      >
                        驳回
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
