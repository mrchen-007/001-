import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, 
  Calendar,
  FileText,
  Download,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit,
  MapPin,
  Ruler
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useProjects } from '@/hooks/useProjects';
import type { CostProject } from '@/lib/types';

export default function Projects() {
  const { projects, loading, deleteProject, updateProject } = useProjects();
  const [expandedProject, setExpandedProject] = useState<string | null>(null);

  // 格式化金额显示
  const formatMoney = (value: number) => {
    if (value >= 10000) {
      return `¥${(value / 10000).toFixed(1)}亿`;
    }
    return `¥${value.toFixed(0)}万`;
  };

  // 格式化面积显示
  const formatArea = (area: number) => {
    if (area >= 10000) {
      return `${(area / 10000).toFixed(1)}万㎡`;
    }
    return `${area.toFixed(0)}㎡`;
  };

  // 获取状态标签
  const getStatusBadge = (status: CostProject['status']) => {
    const statusConfig = {
      pending: { label: '待提交', className: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20' },
      reviewing: { label: '审核中', className: 'bg-blue-500/10 text-blue-300 border-blue-500/20' },
      completed: { label: '已完成', className: 'bg-green-500/10 text-green-300 border-green-500/20' },
      archived: { label: '已归档', className: 'bg-gray-500/10 text-gray-300 border-gray-500/20' },
    };
    return statusConfig[status];
  };

  // 删除项目确认
  const handleDelete = async (id: string, name: string) => {
    if (confirm(`确定要删除项目"${name}"吗？此操作不可恢复。`)) {
      await deleteProject(id);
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
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">项目台账</h2>
          <p className="text-white/50 mt-1">
            共 {projects.length} 个项目 | 实时数据同步
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
            <FileText className="mr-2 h-4 w-4" />
            导出项目集
          </Button>
          <div className="flex gap-2">
            <Badge variant="secondary" className="px-3 py-1 bg-blue-500/10 text-blue-300 border-blue-500/20">
              全部 {projects.length}
            </Badge>
            <Badge variant="secondary" className="px-3 py-1 bg-green-500/10 text-green-300 border-green-500/20">
              已完成 {projects.filter(p => p.status === 'completed').length}
            </Badge>
            <Badge variant="secondary" className="px-3 py-1 bg-yellow-500/10 text-yellow-300 border-yellow-500/20">
              待提交 {projects.filter(p => p.status === 'pending').length}
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project, index) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="bg-[#111118] border-white/10 hover:border-cyan-500/30 transition-all overflow-hidden h-full flex flex-col">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-cyan-400" />
                      <CardTitle className="text-white text-lg truncate">
                        {project.name}
                      </CardTitle>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-sm text-white/50">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {formatArea(project.area)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(project.createdAt).getFullYear()}年
                      </span>
                    </div>
                  </div>
                  <Badge 
                    className={`shrink-0 px-2 py-1 text-xs ${getStatusBadge(project.status).className}`}
                  >
                    {getStatusBadge(project.status).label}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="flex-1">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-white/50">送审金额</p>
                    <p className="text-lg font-semibold text-white">{formatMoney(project.budgetValue)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/50">审定金额</p>
                    <p className="text-lg font-semibold text-white">{formatMoney(project.finalValue)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/50">核减额</p>
                    <p className="text-lg font-semibold text-green-400">{formatMoney(project.reduction)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/50">核减率</p>
                    <p className="text-lg font-semibold text-cyan-400">{project.reductionRate.toFixed(2)}%</p>
                  </div>
                </div>

                {expandedProject === project.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t border-white/10"
                  >
                    <h4 className="text-white font-semibold mb-3 text-sm">项目详情</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-white/50">项目编号</span>
                        <span className="text-white font-mono">{project.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/50">创建时间</span>
                        <span className="text-white">
                          {new Date(project.createdAt).toLocaleDateString('zh-CN')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/50">更新时间</span>
                        <span className="text-white">
                          {new Date(project.updatedAt).toLocaleDateString('zh-CN')}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4">
                      <h5 className="text-white font-medium mb-2 text-sm">成本节约分析</h5>
                      <div className="space-y-2">
                        <div>
                          <div className="flex justify-between mb-1 text-sm">
                            <span className="text-white/60">目标节约率</span>
                            <span className="text-cyan-400">{(project.reductionRate).toFixed(1)}%</span>
                          </div>
                          <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
                            <div
                              className="absolute left-0 top-0 h-full bg-cyan-400 transition-all"
                              style={{ width: `${Math.min(project.reductionRate, 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </CardContent>

              <CardFooter className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 border-t border-white/10 pt-4 mt-auto">
                <div className="flex items-center gap-2 text-sm text-white/50">
                  <Ruler className="w-4 h-4" />
                  建筑面积: {formatArea(project.area)}
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex-1 sm:flex-none border-white/20 text-white hover:bg-white/10"
                    onClick={() => setExpandedProject(expandedProject === project.id ? null : project.id)}
                  >
                    {expandedProject === project.id ? (
                      <>
                        <ChevronUp className="mr-2 h-4 w-4" />
                        收起
                      </>
                    ) : (
                      <>
                        <ChevronDown className="mr-2 h-4 w-4" />
                        详情
                      </>
                    )}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex-1 sm:flex-none border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/10"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    导出
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 sm:flex-none border-red-500/50 text-red-300 hover:bg-red-500/10"
                    onClick={() => handleDelete(project.id, project.name)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    删除
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>

      {projects.length === 0 && !loading && (
        <div className="text-center py-16">
          <Building2 className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-white/60 text-lg">暂无项目数据</p>
          <p className="text-white/40 text-sm mt-2">创建您的第一个造价项目</p>
        </div>
      )}
    </div>
  );
}