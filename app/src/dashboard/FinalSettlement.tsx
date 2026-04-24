import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileSpreadsheet,
  Upload,
  FileText,
  File,
  Image,
  FileType2,
  ChevronLeft,
  Plus,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  AlertTriangle,
  X,
  Calendar,
  TrendingUp,
  UploadCloud
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useProjects } from '@/hooks/useProjects';
import { useContracts } from '@/hooks/useContracts';
import { useSettlements } from '@/hooks/useCostManagement';
import type { Settlement, SettlementDocument } from '@/lib/types';

// Modal组件
function Modal({ isOpen, onClose, title, children, size = 'lg' }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; size?: 'sm' | 'md' | 'lg' }) {
  if (!isOpen) return null;
  
  const sizeClasses = {
    sm: 'max-w-lg',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
  };
  
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`relative bg-[#1a1a2e] border border-white/10 rounded-xl ${sizeClasses[size]} w-[90%] max-h-[80vh] overflow-y-auto z-[101]`}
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

// 资料上传组件
function DocumentUploadSection({ 
  settlementId, 
  documents, 
  onAdd, 
  onRemove 
}: { 
  settlementId: string;
  documents: SettlementDocument[];
  onAdd: (settlementId: string, doc: Omit<SettlementDocument, 'id' | 'settlementId' | 'uploadedAt'>) => void;
  onRemove: (settlementId: string, docId: string) => void;
}) {
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [newDoc, setNewDoc] = useState({
    name: '',
    type: 'pdf' as 'pdf' | 'excel' | 'image' | 'other',
    filePath: '',
  });

  const handleAdd = () => {
    if (!newDoc.name) {
      alert('请填写资料名称');
      return;
    }
    onAdd(settlementId, newDoc);
    setNewDoc({ name: '', type: 'pdf', filePath: '' });
    setShowUploadForm(false);
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <File className="w-4 h-4 text-red-400" />;
      case 'excel': return <FileType2 className="w-4 h-4 text-green-400" />;
      case 'image': return <Image className="w-4 h-4 text-blue-400" />;
      default: return <File className="w-4 h-4 text-gray-400" />;
    }
  };

  const getFileTypeLabel = (type: string) => {
    switch (type) {
      case 'pdf': return 'PDF文档';
      case 'excel': return 'Excel表格';
      case 'image': return '图片文件';
      default: return '其他';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-white font-medium">结算资料</h4>
        <Button size="sm" className="bg-orange-500 hover:bg-orange-600 text-white" onClick={() => setShowUploadForm(true)}>
          <Upload className="w-4 h-4 mr-2" />
          上传资料
        </Button>
      </div>

      {showUploadForm && (
        <div className="bg-white/5 rounded-lg p-4 space-y-3">
          <div>
            <Label className="text-white/70 text-xs">资料名称</Label>
            <Input
              value={newDoc.name}
              onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
              placeholder="如：竣工图纸.pdf"
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
          </div>
          <div>
            <Label className="text-white/70 text-xs">文件类型</Label>
            <select
              value={newDoc.type}
              onChange={(e) => setNewDoc({ ...newDoc, type: e.target.value as 'pdf' | 'excel' | 'image' | 'other' })}
              className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
            >
              <option value="pdf" className="bg-[#1a1a2e]">PDF文档</option>
              <option value="excel" className="bg-[#1a1a2e]">Excel表格</option>
              <option value="image" className="bg-[#1a1a2e]">图片文件</option>
              <option value="other" className="bg-[#1a1a2e]">其他</option>
            </select>
          </div>
          <div>
            <Label className="text-white/70 text-xs">文件路径</Label>
            <Input
              value={newDoc.filePath}
              onChange={(e) => setNewDoc({ ...newDoc, filePath: e.target.value })}
              placeholder="如：/documents/final.pdf"
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
            <p className="text-white/40 text-xs mt-1">模拟路径，实际项目中应为文件选择器</p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10" onClick={() => setShowUploadForm(false)}>
              取消
            </Button>
            <Button size="sm" className="bg-orange-500 hover:bg-orange-600 text-white" onClick={handleAdd}>
              上传
            </Button>
          </div>
        </div>
      )}

      {documents.length > 0 ? (
        <div className="space-y-2">
          {documents.map((doc) => (
            <div key={doc.id} className="bg-white/5 rounded-lg p-3 border border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getFileIcon(doc.type)}
                <div>
                  <p className="text-white font-medium">{doc.name}</p>
                  <p className="text-white/40 text-xs">
                    {getFileTypeLabel(doc.type)} · {new Date(doc.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                className="border-red-500/50 text-red-300 hover:bg-red-500/10"
                onClick={() => onRemove(settlementId, doc.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-white/40 border border-dashed border-white/10 rounded-lg">
          <UploadCloud className="w-10 h-10 mx-auto mb-2 opacity-50" />
          <p>暂无结算资料</p>
          <p className="text-xs">点击"上传资料"添加结算相关文件</p>
        </div>
      )}
    </div>
  );
}

// 状态流转时间线组件
function StatusTimeline({ settlement }: { settlement: Settlement }) {
  const statusSteps = [
    { key: 'pending', label: '待结算', icon: Clock, date: null },
    { key: 'in_progress', label: '结算中', icon: FileText, date: settlement.settlementStartDate },
    { key: 'auditing', label: '审计中', icon: AlertTriangle, date: settlement.auditStartDate },
    { key: 'finalized', label: '已定案', icon: CheckCircle, date: settlement.auditEndDate || settlement.settlementEndDate },
  ];

  const currentIndex = statusSteps.findIndex(s => s.key === settlement.status);

  return (
    <div className="relative">
      <div className="flex items-center justify-between">
        {statusSteps.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;
          
          return (
            <div key={step.key} className="flex flex-col items-center flex-1">
              {/* 连接线 */}
              {index < statusSteps.length - 1 && (
                <div className="absolute top-4 left-0 w-full h-0.5 bg-white/10">
                  <div 
                    className={`h-full transition-all ${isCompleted ? 'bg-cyan-500' : ''}`}
                    style={{ width: `${(index + 1) / statusSteps.length * 100}%` }}
                  />
                </div>
              )}
              
              <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center ${
                isCompleted 
                  ? 'bg-cyan-500 text-white' 
                  : 'bg-white/10 text-white/40'
              } ${isCurrent ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-[#1a1a2e]' : ''}`}>
                <Icon className="w-4 h-4" />
              </div>
              <span className={`mt-2 text-xs font-medium ${isCompleted ? 'text-white' : 'text-white/40'}`}>
                {step.label}
              </span>
              {step.date && isCompleted && (
                <span className="text-xs text-white/50 mt-1">
                  {new Date(step.date).toLocaleDateString()}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function FinalSettlement() {
  const { projects } = useProjects();
  const { contracts } = useContracts();
  const { settlements, createSettlement, updateSettlement, deleteSettlement, addDocument, removeDocument, getByProject } = useSettlements();
  
  const [viewLevel, setViewLevel] = useState<'overview' | 'project' | 'detail'>('overview');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedSettlement, setSelectedSettlement] = useState<Settlement | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSettlement, setEditingSettlement] = useState<Settlement | null>(null);
  const [formData, setFormData] = useState({
    projectId: '',
    projectName: '',
    finalAmount: 0,
    adjustmentAmount: 0,
    completionDate: '',
    settlementStartDate: '',
    settlementEndDate: '',
    auditStartDate: '',
    auditEndDate: '',
    notes: '',
  });

  // 获取项目的合同
  const getProjectContracts = (projectId: string) => {
    return contracts.filter(c => c.projectId === projectId);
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
      projectName: project?.name || '',
      finalAmount: 0,
      adjustmentAmount: 0,
      completionDate: '',
      settlementStartDate: '',
      settlementEndDate: '',
      auditStartDate: '',
      auditEndDate: '',
      notes: '',
    });
  };

  // 打开新增模态框
  const handleOpenAdd = (projectId?: string) => {
    resetForm(projectId);
    setEditingSettlement(null);
    setIsModalOpen(true);
  };

  // 打开编辑模态框
  const handleOpenEdit = (settlement: Settlement) => {
    setFormData({
      projectId: settlement.projectId,
      projectName: settlement.projectName,
      finalAmount: settlement.finalAmount,
      adjustmentAmount: settlement.adjustmentAmount,
      completionDate: settlement.completionDate || '',
      settlementStartDate: settlement.settlementStartDate || '',
      settlementEndDate: settlement.settlementEndDate || '',
      auditStartDate: settlement.auditStartDate || '',
      auditEndDate: settlement.auditEndDate || '',
      notes: settlement.notes || '',
    });
    setEditingSettlement(settlement);
    setIsModalOpen(true);
  };

  // 提交表单
  const handleSubmit = () => {
    if (!formData.projectName) {
      alert('请输入项目名称');
      return;
    }

    if (editingSettlement) {
      updateSettlement(editingSettlement.id, formData);
    } else {
      createSettlement({
        ...formData,
        status: 'pending',
      });
    }
    
    setIsModalOpen(false);
    setEditingSettlement(null);
    resetForm();
  };

  // 状态变更处理
  const handleStatusChange = (settlementId: string, newStatus: Settlement['status']) => {
    updateSettlement(settlementId, { status: newStatus });
  };

  // 1级：模块总入口
  if (viewLevel === 'overview') {
    const statusStats = {
      pending: settlements.filter(s => s.status === 'pending').length,
      in_progress: settlements.filter(s => s.status === 'in_progress').length,
      auditing: settlements.filter(s => s.status === 'auditing').length,
      finalized: settlements.filter(s => s.status === 'finalized').length,
    };
    const totalFinalAmount = settlements.reduce((sum, s) => sum + s.finalAmount, 0);
    const totalAdjustment = settlements.reduce((sum, s) => sum + s.adjustmentAmount, 0);

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">竣工结算与闭环管理</h1>
            <p className="text-white/50 text-sm mt-1">结算状态跟踪、资料归档、闭环确认</p>
          </div>
          <Button className="bg-orange-500 hover:bg-orange-600 text-white" onClick={() => {
            if (projects.length === 0) {
              alert('请先创建项目');
              return;
            }
            handleOpenAdd();
          }}>
            <Upload className="w-4 h-4 mr-2" />
            新建结算
          </Button>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">待结算</p>
                  <p className="text-2xl font-bold text-yellow-400 mt-1">{statusStats.pending}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">结算中</p>
                  <p className="text-2xl font-bold text-blue-400 mt-1">{statusStats.in_progress}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">审计中</p>
                  <p className="text-2xl font-bold text-orange-400 mt-1">{statusStats.auditing}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#111118] border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">已定案</p>
                  <p className="text-2xl font-bold text-green-400 mt-1">{statusStats.finalized}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 结算列表 */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {settlements.map((settlement) => {
            const project = projects.find(p => p.id === settlement.projectId);
            const statusColors = {
              pending: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', text: 'text-yellow-300', label: '待结算' },
              in_progress: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-300', label: '结算中' },
              auditing: { bg: 'bg-orange-500/10', border: 'border-orange-500/20', text: 'text-orange-300', label: '审计中' },
              finalized: { bg: 'bg-green-500/10', border: 'border-green-500/20', text: 'text-green-300', label: '已定案' },
            };
            const status = statusColors[settlement.status];

            return (
              <Card 
                key={settlement.id} 
                className="bg-[#111118] border-white/10 hover:border-orange-500/30 transition-all cursor-pointer"
                onClick={() => {
                  setSelectedProjectId(settlement.projectId);
                  setSelectedSettlement(settlement);
                  setViewLevel('project');
                }}
              >
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-orange-400" />
                    {settlement.projectName}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">结算状态</span>
                      <Badge className={`${status.bg} ${status.text} border ${status.border}`}>
                        {status.label}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">最终造价</span>
                      <span className="text-orange-400 font-medium">{formatMoney(settlement.finalAmount)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">调整金额</span>
                      <span className={settlement.adjustmentAmount >= 0 ? 'text-green-400' : 'text-red-400'}>
                        {settlement.adjustmentAmount >= 0 ? '+' : ''}{formatMoney(settlement.adjustmentAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50 text-sm">结算资料</span>
                      <Badge variant="secondary" className="bg-purple-500/10 text-purple-300 border-purple-500/20">
                        {settlement.documents.length} 个
                      </Badge>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t border-white/10 pt-4">
                  <div className="w-full flex items-center justify-between text-sm text-white/60">
                    <span>创建时间</span>
                    <span>{new Date(settlement.createdAt).toLocaleDateString()}</span>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {settlements.length === 0 && (
          <div className="text-center py-16">
            <FileSpreadsheet className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-white/60 text-lg">暂无结算数据</p>
            <p className="text-white/40 text-sm mt-2">项目完成后创建竣工结算记录</p>
          </div>
        )}
      </div>
    );
  }

  // 2级：项目结算详情页
  if (viewLevel === 'project' && selectedProjectId) {
    const project = projects.find(p => p.id === selectedProjectId);
    const projectSettlements = getByProject(selectedProjectId);
    
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setViewLevel('overview')}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">{project?.name} - 竣工结算</h1>
            <p className="text-white/50 text-sm mt-1">结算记录：{projectSettlements.length} 个</p>
          </div>
        </div>

        {/* 结算列表 */}
        <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-semibold">结算记录</h3>
              <Button size="sm" className="bg-orange-500 hover:bg-orange-600 text-white" onClick={() => handleOpenAdd(selectedProjectId)}>
                <Plus className="w-4 h-4 mr-2" />
                新建结算
              </Button>
            </div>
          </div>
          
          {projectSettlements.length > 0 ? (
            <div className="divide-y divide-white/5">
              {projectSettlements.map((settlement) => {
                const statusColors = {
                  pending: { bg: 'bg-yellow-500/10', text: 'text-yellow-300', border: 'border-yellow-500/20', label: '待结算' },
                  in_progress: { bg: 'bg-blue-500/10', text: 'text-blue-300', border: 'border-blue-500/20', label: '结算中' },
                  auditing: { bg: 'bg-orange-500/10', text: 'text-orange-300', border: 'border-orange-500/20', label: '审计中' },
                  finalized: { bg: 'bg-green-500/10', text: 'text-green-300', border: 'border-green-500/20', label: '已定案' },
                };
                const status = statusColors[settlement.status];

                return (
                  <div 
                    key={settlement.id} 
                    className="p-4 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <FileText className="w-5 h-5 text-orange-400" />
                          <span className="text-white font-medium">{settlement.projectName}</span>
                          <Badge className={`${status.bg} ${status.text} border ${status.border} text-xs`}>
                            {status.label}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-white/50 mb-3">
                          <div>
                            <span className="text-white/40">最终造价：</span>
                            <span className="text-orange-400 font-medium">{formatMoney(settlement.finalAmount)}</span>
                          </div>
                          <div>
                            <span className="text-white/40">调整金额：</span>
                            <span className={settlement.adjustmentAmount >= 0 ? 'text-green-400' : 'text-red-400'}>
                              {settlement.adjustmentAmount >= 0 ? '+' : ''}{formatMoney(settlement.adjustmentAmount)}
                            </span>
                          </div>
                          <div>
                            <span className="text-white/40">资料数量：</span>
                            <span className="text-white">{settlement.documents.length} 个</span>
                          </div>
                          <div>
                            <span className="text-white/40">创建时间：</span>
                            <span className="text-white">{new Date(settlement.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        {/* 状态时间线简版 */}
                        <div className="flex items-center gap-2 text-xs text-white/40">
                          <Calendar className="w-3 h-3" />
                          <span>竣工：{settlement.completionDate || '未填写'}</span>
                          <span>·</span>
                          <span>结算：{settlement.settlementEndDate || '进行中'}</span>
                          <span>·</span>
                          <span>审计：{settlement.auditEndDate || '未完成'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="border-white/20 text-white hover:bg-white/10"
                          onClick={() => {
                            setSelectedSettlement(settlement);
                            setViewLevel('detail');
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          详情
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="border-orange-500/50 text-orange-300 hover:bg-orange-500/10"
                          onClick={() => handleOpenEdit(settlement)}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          编辑
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="border-red-500/50 text-red-300 hover:bg-red-500/10"
                          onClick={() => {
                            if (confirm('确定删除此结算记录？')) {
                              deleteSettlement(settlement.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileSpreadsheet className="w-12 h-12 mx-auto text-white/20 mb-3" />
              <p className="text-white/60">暂无结算记录</p>
              <Button 
                variant="outline" 
                size="sm"
                className="mt-4 border-orange-500/50 text-orange-300 hover:bg-orange-500/10"
                onClick={() => handleOpenAdd(selectedProjectId)}
              >
                <Plus className="w-4 h-4 mr-2" />
                创建结算
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3级：结算详情页
  if (viewLevel === 'detail' && selectedSettlement) {
    const project = projects.find(p => p.id === selectedSettlement.projectId);
    
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setViewLevel('project')}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">结算详情</h1>
            <p className="text-white/50 text-sm mt-1">{selectedSettlement.projectName}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 基本信息 */}
          <Card className="bg-[#111118] border-white/10 lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-orange-400" />
                基本信息
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">项目名称</span>
                <span className="text-white font-medium text-right">{selectedSettlement.projectName}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">最终造价</span>
                <span className="text-xl font-bold text-orange-400">{formatMoney(selectedSettlement.finalAmount)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">调整金额</span>
                <span className={`text-lg font-semibold ${selectedSettlement.adjustmentAmount >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {selectedSettlement.adjustmentAmount >= 0 ? '+' : ''}{formatMoney(selectedSettlement.adjustmentAmount)}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">结算状态</span>
                <Badge className={`${
                  selectedSettlement.status === 'pending' ? 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20' :
                  selectedSettlement.status === 'in_progress' ? 'bg-blue-500/10 text-blue-300 border-blue-500/20' :
                  selectedSettlement.status === 'auditing' ? 'bg-orange-500/10 text-orange-300 border-orange-500/20' :
                  'bg-green-500/10 text-green-300 border-green-500/20'
                }`}>
                  {selectedSettlement.status === 'pending' ? '待结算' :
                   selectedSettlement.status === 'in_progress' ? '结算中' :
                   selectedSettlement.status === 'auditing' ? '审计中' : '已定案'}
                </Badge>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">竣工验收</span>
                <span className="text-white">{selectedSettlement.completionDate || '未完成'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">结算期间</span>
                <span className="text-white">
                  {selectedSettlement.settlementStartDate || '-'} ~ {selectedSettlement.settlementEndDate || '进行中'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-white/50">审计期间</span>
                <span className="text-white">
                  {selectedSettlement.auditStartDate || '-'} ~ {selectedSettlement.auditEndDate || '未完成'}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-white/50">创建时间</span>
                <span className="text-white">{new Date(selectedSettlement.createdAt).toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          {/* 状态流转时间线 */}
          <Card className="bg-[#111118] border-white/10 lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
                结算进度
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-6">
                <StatusTimeline settlement={selectedSettlement} />
              </div>
              
              {/* 状态操作按钮 */}
              <div className="mt-6 pt-6 border-t border-white/10">
                <h4 className="text-white/70 text-sm mb-3">状态流转操作</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedSettlement.status === 'pending' && (
                    <Button 
                      size="sm"
                      className="bg-blue-500 hover:bg-blue-600 text-white"
                      onClick={() => handleStatusChange(selectedSettlement.id, 'in_progress')}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      开始结算
                    </Button>
                  )}
                  {selectedSettlement.status === 'in_progress' && (
                    <Button 
                      size="sm"
                      className="bg-orange-500 hover:bg-orange-600 text-white"
                      onClick={() => handleStatusChange(selectedSettlement.id, 'auditing')}
                    >
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      提交审计
                    </Button>
                  )}
                  {selectedSettlement.status === 'auditing' && (
                    <Button 
                      size="sm"
                      className="bg-green-500 hover:bg-green-600 text-white"
                      onClick={() => handleStatusChange(selectedSettlement.id, 'finalized')}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      完成定案
                    </Button>
                  )}
                  {selectedSettlement.status === 'finalized' && (
                    <Badge className="bg-green-500/10 text-green-300 border-green-500/20">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      结算已完成
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 结算资料 */}
        <Card className="bg-[#111118] border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-blue-400" />
              结算资料管理
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DocumentUploadSection 
              settlementId={selectedSettlement.id}
              documents={selectedSettlement.documents}
              onAdd={addDocument}
              onRemove={removeDocument}
            />
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button 
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10"
            onClick={() => handleOpenEdit(selectedSettlement)}
          >
            <Edit className="w-4 h-4 mr-2" />
            修改信息
          </Button>
          <Button 
            variant="outline"
            className="border-red-500/50 text-red-300 hover:bg-red-500/10"
            onClick={() => {
              if (confirm('确定删除此结算记录？此操作不可恢复。')) {
                deleteSettlement(selectedSettlement.id);
                setViewLevel('project');
              }
            }}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            删除结算
          </Button>
        </div>
      </div>
    );
  }

  // 模态框内容
  const availableProjects = projects;
  
  return (
    <Modal 
      isOpen={isModalOpen} 
      onClose={() => {
        setIsModalOpen(false);
        setEditingSettlement(null);
      }}
      title={editingSettlement ? '编辑结算记录' : '新建竣工结算'}
      size="lg"
    >
      <div className="space-y-4">
        <div>
          <Label className="text-white/70">关联项目</Label>
          <select
            value={formData.projectId}
            onChange={(e) => {
              const project = projects.find(p => p.id === e.target.value);
              setFormData({ 
                ...formData, 
                projectId: e.target.value,
                projectName: project?.name || ''
              });
            }}
            className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
            disabled={!!editingSettlement}
          >
            {availableProjects.map(p => (
              <option key={p.id} value={p.id} className="bg-[#1a1a2e]">
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-white/70">最终造价（万元）</Label>
            <Input
              type="number"
              value={formData.finalAmount}
              onChange={(e) => setFormData({ ...formData, finalAmount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
          </div>
          <div>
            <Label className="text-white/70">调整金额（万元）</Label>
            <Input
              type="number"
              value={formData.adjustmentAmount}
              onChange={(e) => setFormData({ ...formData, adjustmentAmount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00 (正数为增加，负数为减少)"
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
          </div>
        </div>

        <div>
          <Label className="text-white/70">竣工验收日期</Label>
          <Input
            type="date"
            value={formData.completionDate}
            onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
            className="mt-1 bg-white/5 border-white/10 text-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-white/70">结算开始日期</Label>
            <Input
              type="date"
              value={formData.settlementStartDate}
              onChange={(e) => setFormData({ ...formData, settlementStartDate: e.target.value })}
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
          </div>
          <div>
            <Label className="text-white/70">结算完成日期</Label>
            <Input
              type="date"
              value={formData.settlementEndDate}
              onChange={(e) => setFormData({ ...formData, settlementEndDate: e.target.value })}
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-white/70">审计开始日期</Label>
            <Input
              type="date"
              value={formData.auditStartDate}
              onChange={(e) => setFormData({ ...formData, auditStartDate: e.target.value })}
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
          </div>
          <div>
            <Label className="text-white/70">审计完成日期</Label>
            <Input
              type="date"
              value={formData.auditEndDate}
              onChange={(e) => setFormData({ ...formData, auditEndDate: e.target.value })}
              className="mt-1 bg-white/5 border-white/10 text-white"
            />
          </div>
        </div>

        <div>
          <Label className="text-white/70">备注</Label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="结算相关备注..."
            rows={3}
            className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 resize-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10" onClick={() => setIsModalOpen(false)}>
            取消
          </Button>
          <Button className="bg-orange-500 hover:bg-orange-600 text-white" onClick={handleSubmit}>
            {editingSettlement ? '保存修改' : '创建结算'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}