import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  MoreHorizontal,
  Calendar,
  Users,
  TrendingUp,
  TrendingDown,
  X,
  Loader2
} from 'lucide-react';
import { projectsApi, type Project, type CreateProjectData } from '../../api/projects';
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
        className="relative bg-[#1a1a2e] border border-white/10 rounded-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-auto"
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

export function ProjectsPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  const [formData, setFormData] = useState<CreateProjectData>({
    name: '',
    code: '',
    description: '',
    budget: 0,
    startDate: new Date().toISOString().split('T')[0],
    endDate: ''
  });

  const { data: projectsData, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.getProjects()
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateProjectData) => projectsApi.createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowCreateModal(false);
      setFormData({
        name: '',
        code: '',
        description: '',
        budget: 0,
        startDate: new Date().toISOString().split('T')[0],
        endDate: ''
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => projectsApi.deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setSelectedProject(null);
    }
  });

  const projects = projectsData?.data || [];
  
  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-500/20 text-green-400';
      case 'PAUSED': return 'bg-yellow-500/20 text-yellow-400';
      case 'COMPLETED': return 'bg-blue-500/20 text-blue-400';
      default: return 'bg-white/10 text-white/60';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ACTIVE': return '进行中';
      case 'PAUSED': return '已暂停';
      case 'COMPLETED': return '已完成';
      case 'CANCELLED': return '已取消';
      default: return '草稿';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">项目管理</h1>
          <p className="text-white/50 text-sm mt-1">管理所有在建项目的成本与进度</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          新建项目
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
        <input
          type="text"
          placeholder="搜索项目名称或编号..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-500/50"
        />
      </div>

      {/* Projects Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProjects.map((project, index) => {
            const costRate = project.budget > 0 
              ? ((project.actualCost / project.budget) * 100).toFixed(1) 
              : '0';
            
            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-[#111118] rounded-xl p-5 border border-white/10 hover:border-cyan-500/30 transition-all cursor-pointer"
                onClick={() => setSelectedProject(project)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-white font-semibold">{project.name}</h3>
                    <p className="text-white/40 text-sm">{project.code}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(project.status)}`}>
                    {getStatusText(project.status)}
                  </span>
                </div>

                {/* Progress */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-white/60">项目进度</span>
                    <span className="text-white">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>

                {/* Cost Info */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-white/40 text-xs">预算</p>
                    <p className="text-white font-medium">¥{(project.budget / 10000).toFixed(0)}万</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-xs">实际</p>
                    <p className={`font-medium ${
                      project.actualCost > project.budget ? 'text-red-400' : 'text-green-400'
                    }`}>
                      ¥{(project.actualCost / 10000).toFixed(0)}万
                    </p>
                  </div>
                </div>

                {/* Cost Rate */}
                <div className="flex items-center gap-2">
                  {project.actualCost > project.budget ? (
                    <TrendingUp className="w-4 h-4 text-red-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-green-400" />
                  )}
                  <span className={`text-sm ${
                    project.actualCost > project.budget ? 'text-red-400' : 'text-green-400'
                  }`}>
                    成本执行率 {costRate}%
                  </span>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 mt-4 border-t border-white/10">
                  <div className="flex items-center gap-4 text-sm text-white/40">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{project.endDate ? new Date(project.endDate).toLocaleDateString('zh-CN') : '未设置'}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {!isLoading && filteredProjects.length === 0 && (
        <div className="text-center py-20">
          <p className="text-white/40">暂无项目</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="text-cyan-400 hover:underline mt-2"
          >
            创建第一个项目
          </button>
        </div>
      )}

      {/* Create Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)}>
        <div className="p-6">
          <h2 className="text-xl font-bold text-white mb-6">新建项目</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white/60 text-sm mb-2">项目名称</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                required
              />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">项目编号</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                required
                placeholder="XM-2024-001"
              />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">项目预算（万元）</label>
              <input
                type="number"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white/60 text-sm mb-2">开始日期</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                  required
                />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">结束日期</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500/50"
                />
              </div>
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">项目描述</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500/50 h-20 resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  创建中...
                </>
              ) : (
                '创建项目'
              )}
            </button>
          </form>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!selectedProject} onClose={() => setSelectedProject(null)}>
        {selectedProject && (
          <div className="p-6">
            <h2 className="text-xl font-bold text-white mb-6">{selectedProject.name}</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white/5 rounded-lg p-4 text-center">
                  <p className="text-white/40 text-sm">项目预算</p>
                  <p className="text-xl font-bold text-white">¥{(selectedProject.budget / 10000).toFixed(0)}万</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4 text-center">
                  <p className="text-white/40 text-sm">实际成本</p>
                  <p className={`text-xl font-bold ${
                    selectedProject.actualCost > selectedProject.budget ? 'text-red-400' : 'text-green-400'
                  }`}>
                    ¥{(selectedProject.actualCost / 10000).toFixed(0)}万
                  </p>
                </div>
                <div className="bg-white/5 rounded-lg p-4 text-center">
                  <p className="text-white/40 text-sm">成本偏差</p>
                  <p className={`text-xl font-bold ${
                    selectedProject.actualCost > selectedProject.budget ? 'text-red-400' : 'text-green-400'
                  }`}>
                    {selectedProject.budget > 0 
                      ? (((selectedProject.actualCost - selectedProject.budget) / selectedProject.budget) * 100).toFixed(1)
                      : 0}%
                  </p>
                </div>
              </div>
              <div>
                <p className="text-white/60 text-sm mb-2">项目进度</p>
                <Progress value={selectedProject.progress} className="h-3" />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setSelectedProject(null)}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg transition-colors"
                >
                  关闭
                </button>
                <button
                  onClick={() => {
                    if (confirm('确定要删除这个项目吗？')) {
                      deleteMutation.mutate(selectedProject.id);
                    }
                  }}
                  disabled={deleteMutation.isPending}
                  className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 rounded-lg transition-colors"
                >
                  {deleteMutation.isPending ? '删除中...' : '删除项目'}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
