import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Search, 
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  Sparkles,
  X,
  Eye
} from 'lucide-react';
import { contractsApi, type Contract, type ContractReview } from '../../api/contracts';
import { Progress } from '../../components/ui/Progress';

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

export function ContractsPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [reviewResult, setReviewResult] = useState<ContractReview | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);

  const { data: contractsData, isLoading } = useQuery({
    queryKey: ['contracts'],
    queryFn: () => contractsApi.getContracts()
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, content }: { id: string; content: string }) => 
      contractsApi.reviewContract(id, content),
    onSuccess: (data) => {
      if (data.data) {
        setReviewResult(data.data.review);
      }
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
    }
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'APPROVE' | 'REJECT' }) =>
      contractsApi.approveContract(id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      setSelectedContract(null);
      setReviewResult(null);
    }
  });

  const contracts = contractsData?.data || [];
  
  const filteredContracts = contracts.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         c.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'REJECTED': return <XCircle className="w-4 h-4 text-red-400" />;
      case 'PENDING': return <Clock className="w-4 h-4 text-orange-400" />;
      default: return <FileText className="w-4 h-4 text-white/40" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-500 text-white';
      case 'REJECTED': return 'bg-red-500 text-white';
      case 'PENDING': return 'bg-orange-500 text-white';
      default: return 'bg-white/20 text-white';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'APPROVED': return '已通过';
      case 'REJECTED': return '已驳回';
      case 'PENDING': return '审核中';
      default: return '草稿';
    }
  };

  const handleReview = async () => {
    if (!selectedContract) return;
    setIsReviewing(true);
    
    const contractContent = `
合同名称: ${selectedContract.name}
合同编号: ${selectedContract.code}
合同类型: ${selectedContract.type}
合同金额: ${selectedContract.amount}元
签约方: ${selectedContract.party}
签约日期: ${selectedContract.signDate}
    `;
    
    await reviewMutation.mutateAsync({
      id: selectedContract.id,
      content: contractContent
    });
    
    setIsReviewing(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">合同审核</h1>
          <p className="text-white/50 text-sm mt-1">AI智能识别合同风险条款</p>
        </div>
        <button className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" />
          上传合同
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '总合同数', value: contracts.length },
          { label: '待审核', value: contracts.filter(c => c.status === 'PENDING').length },
          { label: '已通过', value: contracts.filter(c => c.status === 'APPROVED').length },
          { label: '本月新增', value: contracts.filter(c => {
            const date = new Date(c.createdAt);
            const now = new Date();
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
          }).length }
        ].map((stat, index) => (
          <div key={index} className="bg-[#111118] rounded-xl p-4 border border-white/10">
            <p className="text-white/50 text-sm">{stat.label}</p>
            <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="搜索合同名称或编号..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500/50"
        >
          <option value="all">全部状态</option>
          <option value="DRAFT">草稿</option>
          <option value="PENDING">审核中</option>
          <option value="APPROVED">已通过</option>
          <option value="REJECTED">已驳回</option>
        </select>
      </div>

      {/* Contracts List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        </div>
      ) : (
        <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 text-white/60 text-sm">
            <div className="col-span-4">合同信息</div>
            <div className="col-span-2">金额</div>
            <div className="col-span-2">风险评分</div>
            <div className="col-span-2">状态</div>
            <div className="col-span-2">操作</div>
          </div>
          
          {filteredContracts.map((contract) => (
            <div
              key={contract.id}
              className="grid grid-cols-12 gap-4 p-4 border-b border-white/5 hover:bg-white/5 transition-colors items-center"
            >
              <div className="col-span-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">{contract.name}</p>
                    <p className="text-white/40 text-sm">{contract.code}</p>
                  </div>
                </div>
              </div>
              
              <div className="col-span-2">
                <p className="text-white font-medium">¥{(contract.amount / 10000).toFixed(0)}万</p>
                <p className="text-white/40 text-sm">{new Date(contract.signDate).toLocaleDateString('zh-CN')}</p>
              </div>
              
              <div className="col-span-2">
                {contract.reviews && contract.reviews[0] ? (
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`font-medium ${
                        contract.reviews[0].riskScore >= 80 ? 'text-green-400' :
                        contract.reviews[0].riskScore >= 60 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {contract.reviews[0].riskScore}分
                      </span>
                    </div>
                    <Progress value={contract.reviews[0].riskScore} className="h-1 mt-1" />
                  </div>
                ) : (
                  <span className="text-white/40 text-sm">未审核</span>
                )}
              </div>
              
              <div className="col-span-2">
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(contract.status)}`}>
                  {getStatusIcon(contract.status)}
                  {getStatusText(contract.status)}
                </span>
              </div>
              
              <div className="col-span-2 flex items-center gap-2">
                <button
                  onClick={() => {
                    setSelectedContract(contract);
                    setReviewResult(contract.reviews?.[0] || null);
                  }}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && filteredContracts.length === 0 && (
        <div className="text-center py-20">
          <p className="text-white/40">暂无合同</p>
        </div>
      )}

      {/* Contract Detail Modal */}
      <Modal isOpen={!!selectedContract} onClose={() => { setSelectedContract(null); setReviewResult(null); }}>
        {selectedContract && (
          <div className="p-6">
            <h2 className="text-xl font-bold text-white mb-6">合同详情</h2>
            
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
                  <p className="text-xl font-bold text-white">¥{(selectedContract.amount / 10000).toFixed(0)}万</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-white/40 text-sm">签约日期</p>
                  <p className="text-xl font-bold text-white">{new Date(selectedContract.signDate).toLocaleDateString('zh-CN')}</p>
                </div>
              </div>

              {/* AI Review Section */}
              {reviewResult ? (
                <div className="bg-white/5 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-white font-medium">AI审核结果</h4>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      reviewResult.riskScore >= 80 ? 'bg-green-500 text-white' :
                      reviewResult.riskScore >= 60 ? 'bg-yellow-500 text-white' :
                      'bg-red-500 text-white'
                    }`}>
                      {reviewResult.riskScore}分 - {reviewResult.riskLevel === 'LOW' ? '低风险' : reviewResult.riskLevel === 'MEDIUM' ? '中风险' : '高风险'}
                    </span>
                  </div>
                  
                  {reviewResult.issues && reviewResult.issues.length > 0 && (
                    <div className="space-y-2 mb-4">
                      <p className="text-white/60 text-sm">发现问题:</p>
                      {reviewResult.issues.map((issue, i) => (
                        <div key={i} className="flex items-start gap-2 p-2 bg-white/5 rounded">
                          <span className={`w-2 h-2 rounded-full mt-1.5 ${
                            issue.severity === 'high' ? 'bg-red-400' :
                            issue.severity === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
                          }`} />
                          <div>
                            <p className="text-white text-sm">{issue.description}</p>
                            <p className="text-white/50 text-xs">{issue.suggestion}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <p className="text-white/60 text-sm">{reviewResult.summary}</p>
                </div>
              ) : (
                <div className="bg-white/5 rounded-lg p-4 text-center">
                  <p className="text-white/60 mb-4">尚未进行AI审核</p>
                  <button
                    onClick={handleReview}
                    disabled={isReviewing || reviewMutation.isPending}
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 mx-auto transition-colors disabled:opacity-50"
                  >
                    {isReviewing || reviewMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        AI审核中...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        AI智能审核
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Actions */}
              {selectedContract.status === 'PENDING' && (
                <div className="flex gap-3">
                  <button
                    onClick={() => approveMutation.mutate({ id: selectedContract.id, action: 'APPROVE' })}
                    disabled={approveMutation.isPending}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition-colors disabled:opacity-50"
                  >
                    通过
                  </button>
                  <button
                    onClick={() => approveMutation.mutate({ id: selectedContract.id, action: 'REJECT' })}
                    disabled={approveMutation.isPending}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg transition-colors disabled:opacity-50"
                  >
                    驳回
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
