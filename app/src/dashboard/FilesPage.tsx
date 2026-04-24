import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FolderOpen, 
  FileText, 
  FileCode, 
  FileSpreadsheet,
  FileImage,
  File,
  Plus,
  Copy,
  ExternalLink,
  Upload,
  RefreshCw,
  Filter,
  Search,
  HardDrive
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useFiles } from '@/hooks/useFiles';
import type { FileRecord } from '@/lib/types';

// 文件类型图标映射
const FileTypeIcon = ({ type, size = 20 }: { type: FileRecord['type']; size?: number }) => {
  const iconClass = "text-cyan-400";
  switch (type) {
    case 'code':
      return <FileCode className={`${iconClass}`} size={size} />;
    case 'excel':
      return <FileSpreadsheet className={`${iconClass} text-green-400`} size={size} />;
    case 'pdf':
      return <FileText className={`${iconClass} text-red-400`} size={size} />;
    case 'image':
      return <FileImage className={`${iconClass} text-purple-400`} size={size} />;
    default:
      return <File className={`${iconClass}`} size={size} />;
  }
};

// 格式化文件大小
const formatSize = (bytes: number): string => {
  if (bytes >= 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }
  return `${bytes} B`;
};

// 格式化日期
const formatDate = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function FilesPage() {
  const { files, loading, deleteFile, markSynced, addFile } = useFiles();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<FileRecord['type'] | 'all'>('all');
  const [syncFilter, setSyncFilter] = useState<'all' | 'synced' | 'unsynced'>('all');

  // 筛选文件
  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         file.path.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || file.type === typeFilter;
    const matchesSync = syncFilter === 'all' || 
                       (syncFilter === 'synced' && file.synced) ||
                       (syncFilter === 'unsynced' && !file.synced);
    return matchesSearch && matchesType && matchesSync;
  });

  // 统计数据
  const stats = {
    total: files.length,
    synced: files.filter(f => f.synced).length,
    unsynced: files.filter(f => !f.synced).length,
    byType: {
      code: files.filter(f => f.type === 'code').length,
      excel: files.filter(f => f.type === 'excel').length,
      pdf: files.filter(f => f.type === 'pdf').length,
      doc: files.filter(f => f.type === 'doc').length,
      image: files.filter(f => f.type === 'image').length,
      other: files.filter(f => f.type === 'other').length,
    },
  };

  // 模拟添加文件
  const handleAddSampleFile = async () => {
    const types: FileRecord['type'][] = ['code', 'excel', 'pdf', 'doc'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const fileName = `示例文件_${Date.now()}.${randomType === 'code' ? 'ts' : randomType === 'excel' ? 'xlsx' : randomType === 'pdf' ? 'pdf' : 'doc'}`;
    const sampleFile = {
      name: fileName,
      path: `D:/Projects/Sample/${fileName}`,
      directory: 'D:/Projects/Sample',
      type: randomType,
      size: Math.floor(Math.random() * 1024 * 1024 * 10),
      synced: false,
      localModified: new Date().toISOString(),
    } as Omit<FileRecord, 'id' | 'createdAt'>;
    await addFile(sampleFile);
  };

  // 复制路径到剪贴板
  const copyPath = (path: string) => {
    navigator.clipboard.writeText(path);
    // 可以添加toast提示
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
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">文件归档</h2>
          <p className="text-white/50 mt-1">
            本地文件托管 | 自动同步追踪 | 快速访问
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline" 
            className="border-white/20 text-white hover:bg-white/10"
            onClick={handleAddSampleFile}
          >
            <Plus className="mr-2 h-4 w-4" />
            添加示例文件
          </Button>
          <Button 
            variant="outline" 
            className="border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/10"
          >
            <Upload className="mr-2 h-4 w-4" />
            批量导入
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <HardDrive className="w-5 h-5 text-cyan-400" />
            <span className="text-white/50 text-sm">全部文件</span>
          </div>
          <p className="text-2xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <RefreshCw className="w-5 h-5 text-green-400" />
            <span className="text-white/50 text-sm">已同步</span>
          </div>
          <p className="text-2xl font-bold text-green-400">{stats.synced}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <Upload className="w-5 h-5 text-yellow-400" />
            <span className="text-white/50 text-sm">待同步</span>
          </div>
          <p className="text-2xl font-bold text-yellow-400">{stats.unsynced}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <FileCode className="w-5 h-5 text-blue-400" />
            <span className="text-white/50 text-sm">代码</span>
          </div>
          <p className="text-2xl font-bold text-blue-400">{stats.byType.code}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <FileSpreadsheet className="w-5 h-5 text-green-400" />
            <span className="text-white/50 text-sm">表格</span>
          </div>
          <p className="text-2xl font-bold text-green-400">{stats.byType.excel}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-5 h-5 text-red-400" />
            <span className="text-white/50 text-sm">文档</span>
          </div>
          <p className="text-2xl font-bold text-red-400">{stats.byType.pdf + stats.byType.doc}</p>
        </div>
      </div>

      {/* 筛选工具栏 */}
      <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <Input
              placeholder="搜索文件名或路径..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
            />
          </div>
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-white/20 text-white">
                  <Filter className="mr-2 h-4 w-4" />
                  类型: {typeFilter === 'all' ? '全部' : typeFilter}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[#1a1a2e] border-white/10">
                <DropdownMenuItem onClick={() => setTypeFilter('all')}>全部</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTypeFilter('code')}>代码</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTypeFilter('excel')}>表格</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTypeFilter('pdf')}>PDF</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTypeFilter('doc')}>文档</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTypeFilter('image')}>图片</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-white/20 text-white">
                  同步状态: {syncFilter === 'all' ? '全部' : syncFilter === 'synced' ? '已同步' : '未同步'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[#1a1a2e] border-white/10">
                <DropdownMenuItem onClick={() => setSyncFilter('all')}>全部</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSyncFilter('synced')}>已同步</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSyncFilter('unsynced')}>未同步</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* 文件列表表格 */}
      <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
        <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="text-white/60 w-[40px]">图标</TableHead>
              <TableHead className="text-white/60">文件名</TableHead>
              <TableHead className="text-white/60">路径</TableHead>
              <TableHead className="text-white/60">类型</TableHead>
              <TableHead className="text-white/60">大小</TableHead>
              <TableHead className="text-white/60">同步状态</TableHead>
              <TableHead className="text-white/60">修改时间</TableHead>
              <TableHead className="text-white/60 text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredFiles.length === 0 ? (
              <TableRow className="border-white/10">
                <TableCell colSpan={8} className="text-center py-12 text-white/40">
                  <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>暂无文件数据</p>
                  <p className="text-sm mt-1">点击"添加示例文件"快速开始</p>
                </TableCell>
              </TableRow>
            ) : (
              filteredFiles.map((file, index) => (
                <motion.tr
                  key={file.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-white/10 hover:bg-white/5"
                >
                  <TableCell>
                    <FileTypeIcon type={file.type} />
                  </TableCell>
                  <TableCell className="font-medium text-white truncate max-w-[200px]">
                    {file.name}
                  </TableCell>
                  <TableCell className="text-white/60 truncate max-w-[300px]">
                    {file.path}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-white/5 border-white/20 text-xs">
                      {file.type.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-white/60 text-sm">
                    {formatSize(file.size)}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline"
                      className={`${
                        file.synced 
                          ? 'bg-green-500/10 text-green-300 border-green-500/20' 
                          : 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20'
                      }`}
                    >
                      {file.synced ? '已同步' : '未同步'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-white/60 text-sm">
                    {formatDate(file.localModified)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-white/60 hover:text-white"
                        onClick={() => copyPath(file.path)}
                        title="复制路径"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-white/60 hover:text-white"
                        title="打开文件夹"
                      >
                        <FolderOpen className="w-4 h-4" />
                      </Button>
                      {!file.synced && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-green-400 hover:text-green-300"
                          onClick={() => markSynced(file.id)}
                          title="标记为已同步"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-400 hover:text-red-300"
                        onClick={() => deleteFile(file.id)}
                        title="删除"
                      >
                        <File className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* 底部提示 */}
      <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
        <div className="flex items-start gap-3">
          <HardDrive className="w-5 h-5 text-cyan-400 mt-0.5" />
          <div className="text-sm text-white/60">
            <p className="font-medium text-white mb-1">文件托管说明</p>
            <ul className="list-disc list-inside space-y-1 text-white/40">
              <li>本地文件路径仅作记录，实际文件需在本地存在</li>
              <li>"打开文件夹"功能会尝试在系统资源管理器中定位文件</li>
              <li>云同步状态需要配合云端服务使用（当前为本地演示）</li>
              <li>支持常见文件类型：代码(.ts/.js/.py/.sql等)、表格(.xlsx/.csv)、文档(.pdf/.doc)、图片</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}