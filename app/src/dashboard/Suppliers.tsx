import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Star, 
  Search, 
  Filter,
  CheckCircle,
  Phone,
  Mail,
  FileText,
  X,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useSuppliers } from '@/hooks/useSuppliers';
import type { Supplier } from '@/lib/types';

const statusConfig = {
  excellent: { label: '优秀', color: 'bg-green-500', textColor: 'text-green-400' },
  good: { label: '良好', color: 'bg-blue-500', textColor: 'text-blue-400' },
  warning: { label: '预警', color: 'bg-orange-500', textColor: 'text-orange-400' },
  danger: { label: '风险', color: 'bg-red-500', textColor: 'text-red-400' },
};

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

export default function Suppliers() {
  const { suppliers, loading, deleteSupplier } = useSuppliers();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [showNewSupplier, setShowNewSupplier] = useState(false);
  // 删除供应商确认
  const handleDelete = async (id: string, name: string) => {
    if (confirm(`确定要删除供应商"${name}"吗？此操作不可恢复。`)) {
      await deleteSupplier(id);
    }
  };


  const filteredSuppliers = suppliers.filter(supplier => {
    const matchesSearch = supplier.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || supplier.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', ...Array.from(new Set(suppliers.map(s => s.category)))];

  const getStatus = (creditScore: number): 'excellent' | 'good' | 'warning' | 'danger' => {
    if (creditScore >= 80) return 'excellent';
    if (creditScore >= 60) return 'good';
    if (creditScore >= 40) return 'warning';
    return 'danger';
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
          <h1 className="text-2xl font-bold text-white">供应商管理</h1>
          <p className="text-white/50 text-sm mt-1">供应商信用评级与履约分析</p>
        </div>
        <Button 
          className="bg-cyan-500 hover:bg-cyan-600 text-white"
          onClick={() => setShowNewSupplier(true)}
        >
          <Users className="w-4 h-4 mr-2" />
          新增供应商
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: '供应商总数', value: suppliers.length.toString(), change: '+5' },
          { label: '优秀供应商', value: suppliers.filter(s => s.creditScore >= 80).length.toString(), change: '+2' },
          { label: '预警供应商', value: suppliers.filter(s => s.creditScore < 60).length.toString(), change: '-1' },
          { label: '平均信用分', value: suppliers.length > 0 ? (suppliers.reduce((sum, s) => sum + s.creditScore, 0) / suppliers.length).toFixed(1) : '0', change: '+3' },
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
            placeholder="搜索供应商名称..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-white/40" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500/50"
          >
            <option value="all">全部分类</option>
            {categories.filter(c => c !== 'all').map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredSuppliers.map((supplier, index) => {
          const status = statusConfig[getStatus(supplier.creditScore)];
          
          return (
            <motion.div
              key={supplier.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-[#111118] rounded-xl p-5 border border-white/10 hover:border-cyan-500/30 transition-all cursor-pointer"
              onClick={() => setSelectedSupplier(supplier)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">{supplier.name}</h3>
                    <p className="text-white/40 text-sm">{supplier.category}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${status.color} text-white`}>
                  {status.label}
                </span>
              </div>

              {/* Credit Score */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-white/60">信用评分</span>
                  <span className={`font-bold ${status.textColor}`}>{supplier.creditScore}分</span>
                </div>
                <Progress value={supplier.creditScore} className="h-2 bg-white/10" />
              </div>

              {/* Contact Info */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-white/60 text-sm">
                  <Phone className="w-4 h-4 text-cyan-400" />
                  <span>{supplier.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-white/60 text-sm">
                  <Mail className="w-4 h-4 text-cyan-400" />
                  <span className="truncate">{supplier.email}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-cyan-400 hover:text-cyan-300"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSupplier(supplier);
                  }}
                >
                  查看详情
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-red-400 hover:text-red-300"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(supplier.id, supplier.name);
                  }}
                >
                  删除
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filteredSuppliers.length === 0 && !loading && (
        <div className="text-center py-16">
          <Users className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-white/60 text-lg">暂无供应商数据</p>
          <p className="text-white/40 text-sm mt-2">点击"新增供应商"添加</p>
        </div>
      )}

      {/* Supplier Detail Modal */}
      <AnimatePresence>
        {selectedSupplier && (
          <Modal isOpen={!!selectedSupplier} onClose={() => setSelectedSupplier(null)}>
            <div className="p-6">
              <h2 className="text-xl font-bold text-white mb-6 pr-12">供应商详情</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white">{selectedSupplier.name}</h3>
                    <p className="text-white/60">{selectedSupplier.category}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${statusConfig[getStatus(selectedSupplier.creditScore)].color} text-white`}>
                        {statusConfig[getStatus(selectedSupplier.creditScore)].label}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-sm">信用评分</p>
                    <p className={`text-2xl font-bold ${statusConfig[getStatus(selectedSupplier.creditScore)].textColor}`}>
                      {selectedSupplier.creditScore}
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-sm">联系电话</p>
                    <p className="text-white font-medium text-sm">{selectedSupplier.phone}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-sm">邮箱</p>
                    <p className="text-white font-medium text-sm truncate">{selectedSupplier.email}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-white/40 text-sm mb-2">联系人</p>
                    <div className="flex items-center gap-2 text-white bg-white/5 rounded-lg px-3 py-2">
                      <Users className="w-4 h-4 text-cyan-400" />
                      <span>{selectedSupplier.contact}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button 
                    className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white"
                    onClick={() => alert('查看合作记录')}
                  >
                    查看合作记录
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 border-white/20 text-white hover:bg-white/10"
                    onClick={() => alert('编辑供应商信息')}
                  >
                    编辑信息
                  </Button>
                </div>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* New Supplier Modal */}
      <AnimatePresence>
        {showNewSupplier && (
          <Modal isOpen={showNewSupplier} onClose={() => setShowNewSupplier(false)}>
            <div className="p-6">
              <h2 className="text-xl font-bold text-white mb-6 pr-12">新增供应商</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-white/60">供应商名称</label>
                  <input 
                    type="text" 
                    className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                    placeholder="输入供应商名称"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/60">分类</label>
                  <select className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500/50">
                    <option>材料供应商</option>
                    <option>劳务分包</option>
                    <option>设备租赁</option>
                    <option>专业分包</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-white/60">联系人</label>
                  <input 
                    type="text" 
                    className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                    placeholder="输入联系人姓名"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/60">联系电话</label>
                  <input 
                    type="text" 
                    className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                    placeholder="输入联系电话"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/60">邮箱</label>
                  <input 
                    type="email" 
                    className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                    placeholder="输入邮箱地址"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/60">信用评分 (0-100)</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="100"
                    className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                    placeholder="80"
                  />
                </div>
                <Button 
                  className="w-full bg-cyan-500 hover:bg-cyan-600 text-white mt-4"
                  onClick={() => {
                    alert('供应商添加成功');
                    setShowNewSupplier(false);
                  }}
                >
                  添加供应商
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
