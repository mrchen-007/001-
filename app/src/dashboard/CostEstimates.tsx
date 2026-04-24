import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calculator, 
  Upload, 
  FileText, 
  ChevronRight,
  ChevronLeft,
  Plus,
  Trash2,
  Edit,
  Eye,
  TrendingUp,
  Ruler,
  DollarSign,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useProjects } from '@/hooks/useProjects';
import { useCostEstimates } from '@/hooks/useCostManagement';
import type { CostEstimate } from '@/lib/types';

// Modal组件
function Modal({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-[#1a1a2e] border border-white/10 rounded-xl max-w-2xl w-[90%] max-h-[80vh] overflow-y-auto z-[101]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between p-4 border-b border-white/10 bg-[#1a1a2e]">
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

export default function CostEstimates() {
  const { projects } = useProjects();
  const { estimates, loading, createEstimate, updateEstimate, deleteEstimate } = useCostEstimates();
  const [viewLevel, setViewLevel] = useState<'overview' | 'project' | 'detail'>('overview');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedEstimate, setSelectedEstimate] = useState<CostEstimate | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEstimate, setEditingEstimate] = useState<CostEstimate | null>(null);
  const [formData, setFormData] = useState({
    projectId: '',
    fileName: '',
    totalEstimate: 0,
    areaIndex: 0,
    profitMargin: 0,
    estimatedBy: '',
    estimatedAt: '',
    notes: '',
  });

  // 计算每个项目的测算统计
  const getProjectStats = (projectId: string) => {
    const projectEstimates = estimates.filter(e => e.projectId === projectId);
    const latest = projectEstimates.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
    
    return {
      count: projectEstimates.length,
      latest,
      totalEstimate: projectEstimates.reduce((sum, e) => sum + e.totalEstimate, 0),
      avgProfitMargin: projectEstimates.length > 0 
        ? projectEstimates.reduce((sum, e) => sum + e.profitMargin, 0) / projectEstimates.length 
        : 0,
    };
  };

  // 格式化金额
  const formatMoney = (value: number) => {
    if (value >= 10000) return `¥${(value / 10000).toFixed(1)}亿`;
    return `¥${value.toFixed(0)}万`;
  };

  // 重置表单
  const resetForm = (projectId?: string) => {
    const pid = projectId || (projects.length > 0 ? projects[0].id : '');
    const project = projects.find(p => p.id === pid);
    setFormData({
      projectId: pid,
      fileName: '',
      totalEstimate: 0,
      areaIndex: 0,
      profitMargin: 0,
      estimatedBy: '',
      estimatedAt: new Date().toISOString().split('T')[0],
      notes: '',
    });
  };

  // 打开新增模态框
  const handleOpenAdd = (projectId?: string) => {
    resetForm(projectId);
    setEditingEstimate(null);
    setIsModalOpen(true);
  };

  // 打开编辑模态框
  const handleOpenEdit = (estimate: CostEstimate) => {
    setFormData({
      projectId: estimate.projectId,
      fileName: estimate.fileName,
      totalEstimate: estimate.totalEstimate,
      areaIndex: estimate.areaIndex,
      profitMargin: estimate.profitMargin,
      estimatedBy: estimate.estimatedBy,
      estimatedAt: estimate.estimatedAt.split('T')[0],
      notes: estimate.notes || '',
    });
    setEditingEstimate(estimate);
    setIsModalOpen(true);
  };

  // 提交表单
  const handleSubmit = () => {
    if (!formData.fileName || !formData.estimatedBy) {
      alert('请填写完整信息');
      return;
    }
    
    // 自动计算单方造价
    const project = projects.find(p => p.id === formData.projectId);
    const areaIndex = project && formData.totalEstimate 
      ? (formData.totalEstimate * 10000) / project.area // 万元转元除以面积
      : 0;

    if (editingEstimate) {
      updateEstimate(editingEstimate.id, {
        ...formData,
        areaIndex,
        estimatedAt: new Date(formData.estimatedAt).toISOString(),
      });
    } else {
      createEstimate({
        ...formData,
        areaIndex,
        estimatedAt: new Date(formData.estimatedAt).toISOString(),
      });
    }
    
    setIsModalOpen(false);
    setEditingEstimate(null);
    resetForm();
  };

  // 1级：模块总入口
  if (viewLevel === 'overview') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">前期成本测算管理</h1>
            <p className="text-white/50 text-sm mt-1">项目前期成本测算文件归档与分析</p>
          </div>
          <Button className="bg-cyan-500 hover:bg-cyan-600 text-white" onClick={() => {
            if (projects.length === 0) {
              alert('请先创建项目');
              return;
            }
            handleOpenAdd();
          }}>
            <Upload className="w-4 h-4 mr-2" />
            上传测算文件
          </Button>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">测算项目数</p>
                  <p className="text-2xl font-bold text-white mt-1">{projects.length}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                  <Calculator className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">测算总数</p>
                  <p className="text-2xl font-bold text-white mt-1">{estimates.length}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">测算总价</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {formatMoney(estimates.reduce((sum, e) => sum + e.totalEstimate, 0))}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">平均毛利率</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {estimates.length > 0 
                      ? `${(estimates.reduce((sum, e) => sum + e.profitMargin, 0) / estimates.length).toFixed(1)}%`
                      : '0%'}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 项目列表 */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const stats = getProjectStats(project.id);
            return (
              <Card 
                key={project.id} 
                className="bg-[#111118] border-white/10 hover:border-cyan-500/30 transition-all cursor-pointer"
                onClick={() => {
                  setSelectedProjectId(project.id);
                  setViewLevel('project');
                }}
              >
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-cyan-400" />
                    {project.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">建筑面积</span>
                      <span className="text-white text-sm">{project.area.toLocaleString()}㎡</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">测算次数</span>
                      <Badge variant="secondary" className="bg-blue-500/10 text-blue-300 border-blue-500/20">
                        {stats.count} 次
                      </Badge>
                    </div>
                    {stats.latest && (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-white/50 text-sm">最新测算总价</span>
                          <span className="text-cyan-400 font-medium">{formatMoney(stats.latest.totalEstimate)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-white/50 text-sm">单方造价</span>
                          <span className="text-white">{stats.latest.areaIndex.toFixed(2)}元/㎡</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-white/50 text-sm">毛利率</span>
                          <span className={`font-medium ${stats.latest.profitMargin >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {stats.latest.profitMargin.toFixed(1)}%
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="border-t border-white/10 pt-4">
                  <div className="w-full flex items-center justify-between text-sm text-white/60">
                    <span>最后测算：{stats.latest ? new Date(stats.latest.createdAt).toLocaleDateString() : '暂无'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {projects.length === 0 && (
          <div className="text-center py-16">
            <Calculator className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-white/60 text-lg">暂无项目数据</p>
            <p className="text-white/40 text-sm mt-2">请先创建项目后再进行成本测算</p>
          </div>
        )}
      </div>
    );
  }

  // 2级：项目测算详情页
  if (viewLevel === 'project' && selectedProjectId) {
    const project = projects.find(p => p.id === selectedProjectId);
    const projectEstimates = estimates.filter(e => e.projectId === selectedProjectId);
    
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setViewLevel('overview')}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">{project?.name} - 成本测算</h1>
            <p className="text-white/50 text-sm mt-1">建筑面积：{project?.area.toLocaleString()}㎡</p>
          </div>
        </div>

        {/* 统计概览 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-4">
              <p className="text-white/50 text-sm">测算记录数</p>
              <p className="text-xl font-bold text-white mt-1">{projectEstimates.length}</p>
            </CardContent>
          </Card>
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-4">
              <p className="text-white/50 text-sm">最新测算总价</p>
              <p className="text-xl font-bold text-cyan-400 mt-1">
                {projectEstimates.length > 0 
                  ? formatMoney(projectEstimates[0].totalEstimate)
                  : '暂无'}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-4">
              <p className="text-white/50 text-sm">单方造价</p>
              <p className="text-xl font-bold text-white mt-1">
                {projectEstimates.length > 0 
                  ? `${projectEstimates[0].areaIndex.toFixed(2)}元/㎡`
                  : '暂无'}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-4">
              <p className="text-white/50 text-sm">毛利率</p>
              <p className="text-xl font-bold text-green-400 mt-1">
                {projectEstimates.length > 0 
                  ? `${projectEstimates[0].profitMargin.toFixed(1)}%`
                  : '暂无'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 测算记录列表 */}
        <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-semibold">测算记录</h3>
              <Button size="sm" className="bg-cyan-500 hover:bg-cyan-600 text-white" onClick={() => handleOpenAdd(selectedProjectId)}>
                <Plus className="w-4 h-4 mr-2" />
                新增测算
              </Button>
            </div>
          </div>
          
          {projectEstimates.length > 0 ? (
            <div className="divide-y divide-white/5">
              {projectEstimates.map((estimate) => (
                <div 
                  key={estimate.id} 
                  className="p-4 hover:bg-white/5 transition-colors flex items-center justify-between"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <FileText className="w-5 h-5 text-cyan-400" />
                      <span className="text-white font-medium">{estimate.fileName}</span>
                      <Badge className="bg-blue-500/10 text-blue-300 border-blue-500/20 text-xs">
                        {estimate.estimatedBy}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-white/50">
                      <span>测算总价：<span className="text-cyan-400">{formatMoney(estimate.totalEstimate)}</span></span>
                      <span>单方造价：<span className="text-white">{estimate.areaIndex.toFixed(2)}元/㎡</span></span>
                      <span>毛利率：<span className={estimate.profitMargin >= 0 ? 'text-green-400' : 'text-red-400'}>{estimate.profitMargin.toFixed(1)}%</span></span>
                      <span>测算时间：{new Date(estimate.estimatedAt).toLocaleDateString()}</span>
                    </div>
                    {estimate.notes && (
                      <p className="text-white/40 text-xs mt-2">{estimate.notes}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="border-white/20 text-white hover:bg-white/10"
                      onClick={() => setSelectedEstimate(estimate)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      详情
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/10"
                      onClick={() => handleOpenEdit(estimate)}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      编辑
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="border-red-500/50 text-red-300 hover:bg-red-500/10"
                      onClick={() => {
                        if (confirm('确定删除此测算记录？')) {
                          deleteEstimate(estimate.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calculator className="w-12 h-12 mx-auto text-white/20 mb-3" />
              <p className="text-white/60">暂无测算记录</p>
              <Button 
                variant="outline" 
                size="sm"
                className="mt-4 border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/10"
                onClick={() => handleOpenAdd(selectedProjectId)}
              >
                <Plus className="w-4 h-4 mr-2" />
                创建首次测算
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3级：测算明细页
  if (viewLevel === 'detail' && selectedEstimate) {
    const project = projects.find(p => p.id === selectedEstimate.projectId);
    
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setViewLevel('project')}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">测算详情</h1>
            <p className="text-white/50 text-sm mt-1">{selectedEstimate.fileName}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 基本信息 */}
          <Card className="bg-[#111118] border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                基本信息
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">测算文件</span>
                <span className="text-white font-medium">{selectedEstimate.fileName}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">测算人</span>
                <span className="text-white">{selectedEstimate.estimatedBy}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">测算时间</span>
                <span className="text-white">{new Date(selectedEstimate.estimatedAt).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">创建时间</span>
                <span className="text-white">{new Date(selectedEstimate.createdAt).toLocaleString()}</span>
              </div>
              {selectedEstimate.notes && (
                <div className="py-2 border-b border-white/5">
                  <span className="text-white/50 block mb-2">备注</span>
                  <p className="text-white text-sm bg-white/5 p-3 rounded-lg">{selectedEstimate.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 测算结果 */}
          <Card className="bg-[#111118] border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-green-400" />
                测算结果
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">测算总价</span>
                <span className="text-2xl font-bold text-cyan-400">{formatMoney(selectedEstimate.totalEstimate)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">单方造价</span>
                <span className="text-xl font-semibold text-white">{selectedEstimate.areaIndex.toFixed(2)}元/㎡</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">毛利率</span>
                <span className={`text-xl font-semibold ${selectedEstimate.profitMargin >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {selectedEstimate.profitMargin.toFixed(1)}%
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-3">
          <Button 
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10"
            onClick={() => handleOpenEdit(selectedEstimate)}
          >
            <Edit className="w-4 h-4 mr-2" />
            修改测算
          </Button>
        </div>
      </div>
    );
  }

  // 模态框内容
  const currentProject = projects.find(p => p.id === formData.projectId);
  
  return (
    <Modal 
      isOpen={isModalOpen} 
      onClose={() => {
        setIsModalOpen(false);
        setEditingEstimate(null);
      }}
      title={editingEstimate ? '编辑测算' : '新增测算'}
    >
      <div className="space-y-4">
        <div>
          <Label className="text-white/70">关联项目</Label>
          <select
            value={formData.projectId}
            onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
            className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
            disabled={!!editingEstimate}
          >
            {projects.map(p => (
              <option key={p.id} value={p.id} className="bg-[#1a1a2e]">
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label className="text-white/70">测算文件名称</Label>
          <Input
            value={formData.fileName}
            onChange={(e) => setFormData({ ...formData, fileName: e.target.value })}
            placeholder="如：成本测算报告V1.0"
            className="mt-1 bg-white/5 border-white/10 text-white"
          />
        </div>

        <div>
          <Label className="text-white/70">测算总价（万元）</Label>
          <Input
            type="number"
            value={formData.totalEstimate}
            onChange={(e) => setFormData({ ...formData, totalEstimate: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
            className="mt-1 bg-white/5 border-white/10 text-white"
          />
        </div>

        <div>
          <Label className="text-white/70">毛利率（%）</Label>
          <Input
            type="number"
            step="0.1"
            value={formData.profitMargin}
            onChange={(e) => setFormData({ ...formData, profitMargin: parseFloat(e.target.value) || 0 })}
            placeholder="0.0"
            className="mt-1 bg-white/5 border-white/10 text-white"
          />
        </div>

        <div>
          <Label className="text-white/70">测算人</Label>
          <Input
            value={formData.estimatedBy}
            onChange={(e) => setFormData({ ...formData, estimatedBy: e.target.value })}
            placeholder="填写测算人姓名"
            className="mt-1 bg-white/5 border-white/10 text-white"
          />
        </div>

        <div>
          <Label className="text-white/70">测算日期</Label>
          <Input
            type="date"
            value={formData.estimatedAt}
            onChange={(e) => setFormData({ ...formData, estimatedAt: e.target.value })}
            className="mt-1 bg-white/5 border-white/10 text-white"
          />
        </div>

        <div>
          <Label className="text-white/70">备注</Label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="可选填写备注信息"
            rows={3}
            className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-white/40 resize-none"
          />
        </div>

        {/* 自动计算预览 */}
        {formData.totalEstimate > 0 && currentProject && (
          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-4">
            <p className="text-cyan-300 text-sm font-medium mb-2">自动计算</p>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-white/50">单方造价：</span>
                <span className="text-cyan-400 font-medium">
                  {((formData.totalEstimate * 10000) / currentProject.area).toFixed(2)}元/㎡
                </span>
              </div>
              <div>
                <span className="text-white/50">测算总价：</span>
                <span className="text-cyan-400 font-medium">{formatMoney(formData.totalEstimate)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setIsModalOpen(false)}>
            取消
          </Button>
          <Button className="bg-cyan-500 hover:bg-cyan-600 text-white" onClick={handleSubmit}>
            {editingEstimate ? '保存修改' : '创建测算'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}