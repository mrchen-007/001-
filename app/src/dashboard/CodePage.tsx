import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Code2, 
  Plus, 
  Edit, 
  Trash2, 
  Copy, 
  Check,
  X,
  Search,
  Tag,
  FileCode,
  HardDrive
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import { useCode } from '@/hooks/useCode';
import type { CodeSnippet } from '@/lib/types';

// 简单的语法高亮组件
function CodeBlock({ code, language }: { code: string; language: string }) {
  // 简单的高亮处理（实际项目建议使用Prism.js或Highlight.js）
  const highlightKeywords = (code: string) => {
    const keywords = {
      typescript: ['interface', 'type', 'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from', 'as'],
      python: ['def', 'class', 'import', 'from', 'return', 'if', 'else', 'for', 'while', 'try', 'except', 'with', 'as', 'lambda'],
      sql: ['SELECT', 'FROM', 'WHERE', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'TABLE', 'ALTER', 'DROP', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER'],
    };
    
    const langKeywords = keywords[language as keyof typeof keywords] || [];
    let highlighted = code;
    
    // 转义HTML
    highlighted = highlighted.replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>');
    
    // 高亮字符串
    highlighted = highlighted.replace(/(['"`].*?['"`])/g, '<span class="text-green-400">$1</span>');
    
    // 高亮注释
    highlighted = highlighted.replace(/(\/\/.*$|\/\*[\s\S]*?\*\/|#.*$)/gm, '<span class="text-gray-500">$1</span>');
    
    // 高亮关键字
    langKeywords.forEach(keyword => {
      const regex = new RegExp(`\\b(${keyword})\\b`, 'g');
      highlighted = highlighted.replace(regex, '<span class="text-cyan-400 font-semibold">$1</span>');
    });
    
    return highlighted;
  };

  return (
    <pre className="bg-[#0a0a0f] p-4 rounded-lg overflow-x-auto text-sm text-gray-300 font-mono leading-relaxed">
      <code 
        dangerouslySetInnerHTML={{ __html: highlightKeywords(code) }}
        className="block whitespace-pre-wrap"
      />
    </pre>
  );
}

// 语言标签颜色映射
const languageColors: Record<string, string> = {
  typescript: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
  javascript: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20',
  python: 'bg-green-500/10 text-green-300 border-green-500/20',
  sql: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
  bash: 'bg-gray-500/10 text-gray-300 border-gray-500/20',
  default: 'bg-white/5 text-white/70 border-white/20',
};

export default function CodePage() {
  const { codes, loading, createCode, updateCode, deleteCode, getAllTags, getByTag, getByLanguage } = useCode();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [showEditor, setShowEditor] = useState(false);
  const [editingCode, setEditingCode] = useState<CodeSnippet | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    code: '',
    language: 'typescript',
    tags: '',
    projectId: '',
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // 获取所有唯一语言
  const languages = Array.from(new Set(codes.map(c => c.language)));

  // 获取所有标签
  const allTags = getAllTags();

  // 筛选代码片段
  const filteredCodes = codes.filter(code => {
    const matchesSearch = code.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         code.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLanguage = selectedLanguage === 'all' || code.language === selectedLanguage;
    const matchesTags = selectedTags.length === 0 || 
                       selectedTags.some(tag => code.tags.includes(tag));
    return matchesSearch && matchesLanguage && matchesTags;
  });

  // 打开编辑器（新建或编辑）
  const openEditor = (code?: CodeSnippet) => {
    if (code) {
      setEditingCode(code);
      setFormData({
        title: code.title,
        description: code.description || '',
        code: code.code,
        language: code.language,
        tags: code.tags.join(', '),
        projectId: code.projectId || '',
      });
    } else {
      setEditingCode(null);
      setFormData({
        title: '',
        description: '',
        code: '',
        language: 'typescript',
        tags: '',
        projectId: '',
      });
    }
    setShowEditor(true);
  };

  // 保存代码片段
  const handleSave = async () => {
    const tags = formData.tags.split(',').map(t => t.trim()).filter(Boolean);
    
    if (editingCode) {
      await updateCode(editingCode.id, {
        title: formData.title,
        description: formData.description,
        code: formData.code,
        language: formData.language,
        tags,
        projectId: formData.projectId || undefined,
      });
    } else {
      await createCode({
        title: formData.title,
        description: formData.description,
        code: formData.code,
        language: formData.language,
        tags,
        projectId: formData.projectId || undefined,
      });
    }
    setShowEditor(false);
    setEditingCode(null);
  };

  // 删除确认
  const handleDelete = async (id: string) => {
    if (confirm('确定删除此代码片段吗？')) {
      await deleteCode(id);
    }
  };

  // 复制代码
  const handleCopy = async (code: string, id: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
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
          <h2 className="text-2xl font-bold text-white">代码托管</h2>
          <p className="text-white/50 mt-1">
            代码片段管理 | 语法高亮 | 标签分类
          </p>
        </div>
        <Button 
          variant="outline" 
          className="border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/10"
          onClick={() => openEditor()}
        >
          <Plus className="mr-2 h-4 w-4" />
          新建代码片段
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <Code2 className="w-5 h-5 text-cyan-400" />
            <span className="text-white/50 text-sm">代码片段</span>
          </div>
          <p className="text-2xl font-bold text-white">{codes.length}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <FileCode className="w-5 h-5 text-blue-400" />
            <span className="text-white/50 text-sm">TypeScript</span>
          </div>
          <p className="text-2xl font-bold text-blue-400">{codes.filter(c => c.language === 'typescript').length}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <HardDrive className="w-5 h-5 text-green-400" />
            <span className="text-white/50 text-sm">Python</span>
          </div>
          <p className="text-2xl font-bold text-green-400">{codes.filter(c => c.language === 'python').length}</p>
        </div>
        <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <Tag className="w-5 h-5 text-purple-400" />
            <span className="text-white/50 text-sm">标签数量</span>
          </div>
          <p className="text-2xl font-bold text-purple-400">{allTags.length}</p>
        </div>
      </div>

      {/* 筛选工具栏 */}
      <div className="bg-[#111118] rounded-xl p-4 border border-white/10">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <Input
              placeholder="搜索代码标题或内容..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-white/20 text-white">
                  <FileCode className="mr-2 h-4 w-4" />
                  语言: {selectedLanguage === 'all' ? '全部' : selectedLanguage}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[#1a1a2e] border-white/10">
                <DropdownMenuItem onClick={() => setSelectedLanguage('all')}>全部</DropdownMenuItem>
                {languages.map(lang => (
                  <DropdownMenuItem key={lang} onClick={() => setSelectedLanguage(lang)}>
                    {lang}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-white/20 text-white">
                  <Tag className="mr-2 h-4 w-4" />
                  标签: {selectedTags.length === 0 ? '全部' : `${selectedTags.length}个`}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[#1a1a2e] border-white/10 max-h-60 overflow-y-auto">
                {allTags.map(tag => (
                  <DropdownMenuCheckboxItem
                    key={tag}
                    checked={selectedTags.includes(tag)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedTags(prev => [...prev, tag]);
                      } else {
                        setSelectedTags(prev => prev.filter(t => t !== tag));
                      }
                    }}
                  >
                    {tag}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            {(selectedLanguage !== 'all' || selectedTags.length > 0) && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  setSelectedLanguage('all');
                  setSelectedTags([]);
                }}
                className="text-white/60 hover:text-white"
              >
                <X className="w-4 h-4 mr-1" />
                清除筛选
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 代码列表 */}
      <div className="grid gap-4">
        {filteredCodes.length === 0 ? (
          <Card className="bg-[#111118] border-white/10">
            <CardContent className="py-12 text-center">
              <Code2 className="w-16 h-16 mx-auto text-white/20 mb-4" />
              <p className="text-white/60 text-lg">暂无代码片段</p>
              <p className="text-white/40 text-sm mt-2">点击"新建代码片段"开始</p>
            </CardContent>
          </Card>
        ) : (
          filteredCodes.map((code, index) => (
            <motion.div
              key={code.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="bg-[#111118] border-white/10 hover:border-cyan-500/30 transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-white text-lg">{code.title}</CardTitle>
                        <Badge 
                          variant="outline"
                          className={languageColors[code.language] || languageColors.default}
                        >
                          {code.language}
                        </Badge>
                      </div>
                      {code.description && (
                        <CardDescription className="text-white/50">
                          {code.description}
                        </CardDescription>
                      )}
                      <div className="flex items-center gap-2 mt-2 text-xs text-white/40">
                        <span>{new Date(code.createdAt).toLocaleDateString('zh-CN')}</span>
                        {code.projectId && (
                          <>
                            <span>•</span>
                            <span>关联项目</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-white/60 hover:text-white"
                        onClick={() => handleCopy(code.code, code.id)}
                        title="复制代码"
                      >
                        {copiedId === code.id ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-white/60 hover:text-white"
                        onClick={() => openEditor(code)}
                        title="编辑"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-400 hover:text-red-300"
                        onClick={() => handleDelete(code.id)}
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CodeBlock code={code.code} language={code.language} />
                </CardContent>
                {code.tags.length > 0 && (
                  <CardFooter className="border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Tag className="w-4 h-4 text-white/40" />
                      {code.tags.map((tag, idx) => (
                        <Badge 
                          key={idx} 
                          variant="secondary" 
                          className="bg-white/5 text-white/70 border-white/20 text-xs"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardFooter>
                )}
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* 代码编辑器弹窗 */}
      {showEditor && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#111118] border border-white/10 rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-[#111118] border-b border-white/10 p-4 flex items-center justify-between">
              <h3 className="text-white font-semibold text-lg">
                {editingCode ? '编辑代码片段' : '新建代码片段'}
              </h3>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-white/60 hover:text-white"
                onClick={() => setShowEditor(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-2">标题</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="输入代码片段标题..."
                  className="bg-white/5 border-white/10 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">描述（可选）</label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="简要描述此代码片段..."
                  className="bg-white/5 border-white/10 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">代码</label>
                <Textarea
                  value={formData.code}
                  onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                  placeholder="粘贴您的代码..."
                  className="bg-white/5 border-white/10 text-white font-mono min-h-[300px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-2">语言</label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-full border-white/20 text-white justify-start">
                        <Badge className={languageColors[formData.language] || languageColors.default}>
                          {formData.language}
                        </Badge>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-[#1a1a2e] border-white/10">
                      {['typescript', 'javascript', 'python', 'sql', 'bash'].map(lang => (
                        <DropdownMenuItem 
                          key={lang} 
                          onClick={() => setFormData(prev => ({ ...prev, language: lang }))}
                        >
                          <Badge className={languageColors[lang] || languageColors.default}>
                            {lang}
                          </Badge>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-2">标签（逗号分隔）</label>
                  <Input
                    value={formData.tags}
                    onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                    placeholder="例如: utils, api, helper"
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>
              </div>
            </div>
            <div className="sticky bottom-0 bg-[#111118] border-t border-white/10 p-4 flex justify-end gap-2">
              <Button
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
                onClick={() => setShowEditor(false)}
              >
                取消
              </Button>
              <Button
                className="bg-cyan-500 hover:bg-cyan-600 text-white"
                onClick={handleSave}
                disabled={!formData.title.trim() || !formData.code.trim()}
              >
                {editingCode ? '保存修改' : '创建片段'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}