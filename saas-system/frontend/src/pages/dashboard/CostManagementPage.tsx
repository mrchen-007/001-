import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText,
  DollarSign,
  TrendingUp,
  CheckCircle,
  Plus,
  ArrowRight
} from 'lucide-react';

// 模块配置
const modules = [
  {
    id: 'estimate',
    name: '前期成本测算',
    subtitle: '成本测算管理',
    icon: FileText,
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    path: '/dashboard/cost/estimate',
    stats: { label: '测算项目', value: 0, unit: '个' },
    description: '成本测算文件提交归档、测算总价、项目面积指数、毛利率分析',
  },
  {
    id: 'contract',
    name: '合同造价与价款',
    subtitle: '合同价款管理',
    icon: DollarSign,
    color: 'from-purple-500 to-pink-500',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
    path: '/dashboard/cost/contract',
    stats: { label: '合同总数', value: 0, unit: '个' },
    description: '合同总造价录入、价款形式标注、付款节点配置、进度款支付比例',
  },
  {
    id: 'process',
    name: '过程造价管控',
    subtitle: '过程成本管理',
    icon: TrendingUp,
    color: 'from-orange-500 to-red-500',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
    path: '/dashboard/cost/process',
    stats: { label: '月度申报', value: 0, unit: '次' },
    description: '月度产值申报、工程量确认、进度款申请、设计变更、现场签证',
  },
  {
    id: 'settlement',
    name: '竣工结算闭环',
    subtitle: '结算闭环管理',
    icon: CheckCircle,
    color: 'from-green-500 to-emerald-500',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    path: '/dashboard/cost/settlement',
    stats: { label: '已定案', value: 0, unit: '个' },
    description: '竣工验收跟进、结算状态更新、资料汇总、最终造价确权',
  },
];

export function CostManagementPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    estimate: 0,
    contract: 0,
    process: 0,
    settlement: 0,
  });

  const handleModuleClick = (path: string) => {
    navigate(path);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">造价成本管理</h1>
          <p className="text-white/50 text-sm mt-1">施工核心 - 四大模块全流程管控</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {modules.map((module) => (
          <div
            key={module.id}
            className={`${module.bgColor} rounded-xl p-4 border ${module.borderColor}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <module.icon className={`w-4 h-4 text-${module.id === 'estimate' ? 'blue' : module.id === 'contract' ? 'purple' : module.id === 'process' ? 'orange' : 'green'}-400`} />
              <span className="text-white/60 text-xs">{module.stats.label}</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-white">{stats[module.id as keyof typeof stats]}</span>
              <span className="text-white/40 text-xs">{module.stats.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {modules.map((module, index) => {
          const Icon = module.icon;
          return (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleModuleClick(module.path)}
              className={`${module.bgColor} rounded-xl p-6 border ${module.borderColor} cursor-pointer hover:scale-[1.02] transition-all duration-200 group`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${module.color} flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <ArrowRight className="w-5 h-5 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </div>

              <h3 className="text-lg font-semibold text-white mb-1">{module.name}</h3>
              <p className="text-white/40 text-sm mb-3">{module.subtitle}</p>
              <p className="text-white/60 text-xs leading-relaxed">{module.description}</p>

              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-white/40 text-xs">点击进入</span>
                <button className={`text-xs px-3 py-1.5 rounded-lg bg-gradient-to-r ${module.color} text-white font-medium`}>
                  进入模块
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-[#111118] rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4">快速操作</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => navigate('/dashboard/cost/estimate/new')}
            className="flex items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          >
            <Plus className="w-5 h-5 text-blue-400" />
            <span className="text-white text-sm">新增测算</span>
          </button>
          <button
            onClick={() => navigate('/dashboard/cost/contract/new')}
            className="flex items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          >
            <Plus className="w-5 h-5 text-purple-400" />
            <span className="text-white text-sm">新增合同</span>
          </button>
          <button
            onClick={() => navigate('/dashboard/cost/process/new')}
            className="flex items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          >
            <Plus className="w-5 h-5 text-orange-400" />
            <span className="text-white text-sm">产值申报</span>
          </button>
          <button
            onClick={() => navigate('/dashboard/cost/settlement/new')}
            className="flex items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          >
            <Plus className="w-5 h-5 text-green-400" />
            <span className="text-white text-sm">竣工结算</span>
          </button>
        </div>
      </div>
    </div>
  );
}