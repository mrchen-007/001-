import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Users,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

const projects = [
  {
    id: 1,
    name: '高新区道路改造工程',
    code: 'XM-2024-001',
    budget: 8600,
    actual: 6700,
    status: 'normal',
    progress: 78,
    manager: '张三',
    startDate: '2024-03-01',
    endDate: '2024-12-31',
    team: 12,
  },
  {
    id: 2,
    name: '地铁3号线延伸段',
    code: 'XM-2024-002',
    budget: 25000,
    actual: 22800,
    status: 'warning',
    progress: 65,
    manager: '李四',
    startDate: '2024-01-15',
    endDate: '2025-06-30',
    team: 45,
  },
  {
    id: 3,
    name: '商业综合体建设',
    code: 'XM-2024-003',
    budget: 15000,
    actual: 16200,
    status: 'danger',
    progress: 45,
    manager: '王五',
    startDate: '2024-02-01',
    endDate: '2025-03-31',
    team: 28,
  },
  {
    id: 4,
    name: '住宅小区一期',
    code: 'XM-2024-004',
    budget: 12000,
    actual: 9800,
    status: 'normal',
    progress: 82,
    manager: '赵六',
    startDate: '2024-04-01',
    endDate: '2024-11-30',
    team: 35,
  },
  {
    id: 5,
    name: '桥梁加固工程',
    code: 'XM-2024-005',
    budget: 3200,
    actual: 2800,
    status: 'normal',
    progress: 88,
    manager: '孙七',
    startDate: '2024-05-01',
    endDate: '2024-10-31',
    team: 15,
  },
];

const statusConfig = {
  normal: { label: '正常', color: 'bg-green-500', textColor: 'text-green-400' },
  warning: { label: '预警', color: 'bg-orange-500', textColor: 'text-orange-400' },
  danger: { label: '超支', color: 'bg-red-500', textColor: 'text-red-400' },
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

export default function Projects() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [showNewProject, setShowNewProject] = useState(false);

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">项目管理</h1>
          <p className="text-white/50 text-sm mt-1">管理所有在建项目的成本与进度</p>
        </div>
        <Button 
          className="bg-cyan-500 hover:bg-cyan-600 text-white"
          onClick={() => setShowNewProject(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          新建项目
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="搜索项目名称或编号..."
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
            <option value="normal">正常</option>
            <option value="warning">预警</option>
            <option value="danger">超支</option>
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredProjects.map((project, index) => {
          const status = statusConfig[project.status as keyof typeof statusConfig];
          const costRate = (project.actual / project.budget * 100).toFixed(1);
          
          return (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-[#111118] rounded-xl p-5 border border-white/10 hover:border-cyan-500/30 transition-all cursor-pointer"
              onClick={() => setSelectedProject(project)}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-white font-semibold">{project.name}</h3>
                  <p className="text-white/40 text-sm">{project.code}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${status.color} text-white`}>
                  {status.label}
                </span>
              </div>

              <div className="space-y-4">
                {/* Progress */}
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-white/60">项目进度</span>
                    <span className="text-white">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} className="h-2 bg-white/10" />
                </div>

                {/* Cost Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-white/40 text-xs">预算</p>
                    <p className="text-white font-medium">¥{project.budget}万</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-xs">实际</p>
                    <p className={`font-medium ${
                      project.actual > project.budget ? 'text-red-400' : 'text-green-400'
                    }`}>
                      ¥{project.actual}万
                    </p>
                  </div>
                </div>

                {/* Cost Rate */}
                <div className="flex items-center gap-2">
                  {project.actual > project.budget ? (
                    <TrendingUp className="w-4 h-4 text-red-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-green-400" />
                  )}
                  <span className={`text-sm ${
                    project.actual > project.budget ? 'text-red-400' : 'text-green-400'
                  }`}>
                    成本执行率 {costRate}%
                  </span>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <div className="flex items-center gap-4 text-sm text-white/40">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{project.endDate}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{project.team}人</span>
                    </div>
                  </div>
                  <button className="text-white/40 hover:text-white">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <Modal isOpen={!!selectedProject} onClose={() => setSelectedProject(null)}>
            <div className="p-6">
              <h2 className="text-xl font-bold text-white mb-6 pr-12">{selectedProject.name}</h2>
              
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-sm">项目预算</p>
                    <p className="text-xl font-bold text-white">¥{selectedProject.budget}万</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-sm">实际成本</p>
                    <p className={`text-xl font-bold ${
                      selectedProject.actual > selectedProject.budget ? 'text-red-400' : 'text-green-400'
                    }`}>
                      ¥{selectedProject.actual}万
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-sm">成本偏差</p>
                    <p className={`text-xl font-bold ${
                      selectedProject.actual > selectedProject.budget ? 'text-red-400' : 'text-green-400'
                    }`}>
                      {selectedProject.actual > selectedProject.budget ? '+' : ''}
                      {((selectedProject.actual - selectedProject.budget) / selectedProject.budget * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white/60">项目进度</span>
                    <span className="text-white">{selectedProject.progress}%</span>
                  </div>
                  <Progress value={selectedProject.progress} className="h-3 bg-white/10" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-white/40 text-sm mb-1">项目经理</p>
                    <p className="text-white">{selectedProject.manager}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-sm mb-1">项目编号</p>
                    <p className="text-white">{selectedProject.code}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-sm mb-1">开始日期</p>
                    <p className="text-white">{selectedProject.startDate}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-sm mb-1">预计结束</p>
                    <p className="text-white">{selectedProject.endDate}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button 
                    className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white"
                    onClick={() => alert('查看项目详情')}
                  >
                    查看详情
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 border-white/20 text-white hover:bg-white/10"
                    onClick={() => alert('编辑项目')}
                  >
                    编辑项目
                  </Button>
                </div>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* New Project Modal */}
      <AnimatePresence>
        {showNewProject && (
          <Modal isOpen={showNewProject} onClose={() => setShowNewProject(false)}>
            <div className="p-6">
              <h2 className="text-xl font-bold text-white mb-6 pr-12">新建项目</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-white/60">项目名称</label>
                  <input 
                    type="text" 
                    className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                    placeholder="输入项目名称"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/60">项目预算 (万元)</label>
                  <input 
                    type="number" 
                    className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                    placeholder="输入预算金额"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-white/60">开始日期</label>
                    <input 
                      type="date" 
                      className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-white/60">结束日期</label>
                    <input 
                      type="date" 
                      className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>
                </div>
                <Button 
                  className="w-full bg-cyan-500 hover:bg-cyan-600 text-white mt-4"
                  onClick={() => {
                    alert('项目创建成功');
                    setShowNewProject(false);
                  }}
                >
                  创建项目
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
