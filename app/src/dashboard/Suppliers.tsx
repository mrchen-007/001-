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
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

const suppliers = [
  {
    id: 1,
    name: 'XX建材有限公司',
    category: '材料供应商',
    creditScore: 92,
    cooperationYears: 5,
    projects: 12,
    totalAmount: 8500,
    onTimeRate: 98,
    qualityRate: 95,
    status: 'excellent',
    contact: '张经理',
    phone: '138****8888',
    email: 'zhang@xx.com',
  },
  {
    id: 2,
    name: 'XX劳务公司',
    category: '劳务分包',
    creditScore: 78,
    cooperationYears: 3,
    projects: 8,
    totalAmount: 4200,
    onTimeRate: 85,
    qualityRate: 82,
    status: 'good',
    contact: '李经理',
    phone: '139****9999',
    email: 'li@xx.com',
  },
  {
    id: 3,
    name: 'XX机械设备租赁',
    category: '设备租赁',
    creditScore: 65,
    cooperationYears: 2,
    projects: 5,
    totalAmount: 1800,
    onTimeRate: 75,
    qualityRate: 80,
    status: 'warning',
    contact: '王经理',
    phone: '137****7777',
    email: 'wang@xx.com',
  },
  {
    id: 4,
    name: 'XX混凝土公司',
    category: '材料供应商',
    creditScore: 88,
    cooperationYears: 4,
    projects: 10,
    totalAmount: 6200,
    onTimeRate: 95,
    qualityRate: 92,
    status: 'excellent',
    contact: '赵经理',
    phone: '136****6666',
    email: 'zhao@xx.com',
  },
  {
    id: 5,
    name: 'XX钢结构公司',
    category: '专业分包',
    creditScore: 72,
    cooperationYears: 2,
    projects: 4,
    totalAmount: 3200,
    onTimeRate: 88,
    qualityRate: 85,
    status: 'good',
    contact: '孙经理',
    phone: '135****5555',
    email: 'sun@xx.com',
  },
];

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
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null);
  const [showNewSupplier, setShowNewSupplier] = useState(false);

  const filteredSuppliers = suppliers.filter(supplier => {
    const matchesSearch = supplier.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || supplier.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', ...Array.from(new Set(suppliers.map(s => s.category)))];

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
          { label: '供应商总数', value: '48', change: '+5' },
          { label: '优秀供应商', value: '18', change: '+2' },
          { label: '预警供应商', value: '6', change: '-1' },
          { label: '平均信用分', value: '82', change: '+3' },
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
          const status = statusConfig[supplier.status as keyof typeof statusConfig];
          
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

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="text-center">
                  <p className="text-white/40 text-xs">合作年限</p>
                  <p className="text-white font-medium">{supplier.cooperationYears}年</p>
                </div>
                <div className="text-center">
                  <p className="text-white/40 text-xs">合作项目</p>
                  <p className="text-white font-medium">{supplier.projects}个</p>
                </div>
                <div className="text-center">
                  <p className="text-white/40 text-xs">合作金额</p>
                  <p className="text-white font-medium">¥{supplier.totalAmount}万</p>
                </div>
              </div>

              {/* Rates */}
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <div className="flex items-center gap-1 text-green-400 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  <span>准时率 {supplier.onTimeRate}%</span>
                </div>
                <div className="flex items-center gap-1 text-blue-400 text-sm">
                  <Star className="w-4 h-4" />
                  <span>质量 {supplier.qualityRate}%</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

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
                      <span className={`px-2 py-1 rounded-full text-xs ${statusConfig[selectedSupplier.status as keyof typeof statusConfig].color} text-white`}>
                        {statusConfig[selectedSupplier.status as keyof typeof statusConfig].label}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-sm">信用评分</p>
                    <p className={`text-2xl font-bold ${statusConfig[selectedSupplier.status as keyof typeof statusConfig].textColor}`}>
                      {selectedSupplier.creditScore}
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-sm">准时交付率</p>
                    <p className="text-2xl font-bold text-green-400">{selectedSupplier.onTimeRate}%</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-sm">质量合格率</p>
                    <p className="text-2xl font-bold text-blue-400">{selectedSupplier.qualityRate}%</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-white/40 text-sm mb-2">联系人</p>
                    <div className="flex items-center gap-2 text-white">
                      <Users className="w-4 h-4 text-cyan-400" />
                      <span>{selectedSupplier.contact}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-white/40 text-sm mb-2">联系电话</p>
                    <div className="flex items-center gap-2 text-white">
                      <Phone className="w-4 h-4 text-cyan-400" />
                      <span>{selectedSupplier.phone}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-white/40 text-sm mb-2">邮箱</p>
                    <div className="flex items-center gap-2 text-white">
                      <Mail className="w-4 h-4 text-cyan-400" />
                      <span>{selectedSupplier.email}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-white/40 text-sm mb-2">合作金额</p>
                    <div className="flex items-center gap-2 text-white">
                      <FileText className="w-4 h-4 text-cyan-400" />
                      <span>¥{selectedSupplier.totalAmount}万</span>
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
