import {
  LayoutDashboard,
  FolderKanban,
  FolderOpen,
  Code2,
  FileText,
  TrendingUp,
  Users,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Building2,
  Calculator,
  FileSpreadsheet,
  ClipboardList,
  ClipboardCheck
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: any) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onBack: () => void;
}

const menuItems = [
  { id: 'overview', label: '总览', icon: LayoutDashboard },
  // 造价四大模块
  { id: 'cost-estimates', label: '成本测算', icon: Calculator },
  { id: 'contract-cost', label: '合同造价', icon: FileSpreadsheet },
  { id: 'process-cost', label: '过程管控', icon: ClipboardList },
  { id: 'settlement', label: '竣工结算', icon: ClipboardCheck },
  { id: 'files', label: '文件归档', icon: FolderOpen },
  { id: 'code', label: '代码托管', icon: Code2 },
  { id: 'cost-analysis', label: '成本分析', icon: TrendingUp },
  { id: 'suppliers', label: '供应商', icon: Users },
  { id: 'ai-assistant', label: 'AI助手', icon: Sparkles },
];

export default function Sidebar({ 
  activeTab, 
  onTabChange, 
  isCollapsed, 
  onToggleCollapse,
  onBack 
}: SidebarProps) {
  return (
    <div 
      className={`fixed left-0 top-0 h-full bg-[#111118] border-r border-white/10 transition-all duration-300 z-50 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
        {!isCollapsed && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-semibold text-sm">商务管控中心</span>
          </div>
        )}
        {isCollapsed && (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center mx-auto">
            <Building2 className="w-4 h-4 text-white" />
          </div>
        )}
      </div>

      {/* Toggle Button */}
      <button
        onClick={onToggleCollapse}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center hover:bg-cyan-400 transition-colors"
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4 text-white" />
        ) : (
          <ChevronLeft className="w-4 h-4 text-white" />
        )}
      </button>

      {/* Menu */}
      <nav className="p-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-400 border border-cyan-500/30' 
                  : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : ''}`} />
              {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Back to Landing */}
      <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-white/10">
        <button
          onClick={onBack}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-white/60 hover:bg-white/5 hover:text-white transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          {!isCollapsed && <span className="text-sm font-medium">返回首页</span>}
        </button>
      </div>
    </div>
  );
}
