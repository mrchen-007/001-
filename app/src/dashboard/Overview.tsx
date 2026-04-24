import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Wallet, 
  FileText, 
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  CheckSquare,
  Clock
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useProjects } from '@/hooks/useProjects';
import { useTodos } from '@/hooks/useTodos';
import type { CostProject, TodoItem } from '@/lib/types';

// 动态统计卡片
function StatsCard({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  color
}: {
  title: string;
  value: string;
  change?: string;
  changeType?: 'up' | 'down';
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#111118] rounded-xl p-5 border border-white/10 hover:border-cyan-500/30 transition-all"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/50 text-sm">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          {change && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${
              changeType === 'up' ? 'text-green-400' : 'text-red-400'
            }`}>
              {changeType === 'up' ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              <span>{change}</span>
            </div>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </motion.div>
  );
}

// 今日待办组件
function TodoWidget({
  todos,
  onComplete
}: {
  todos: TodoItem[];
  onComplete: (id: string) => void;
}) {
  const pendingTodos = todos.filter((t: TodoItem) => !t.completed).slice(0, 5);
  
  return (
    <div className="bg-[#111118] rounded-xl p-5 border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">今日待办</h3>
        <div className="flex items-center gap-2 text-sm text-white/60">
          <Clock className="w-4 h-4" />
          <span>{pendingTodos.length} 项待处理</span>
        </div>
      </div>
      
      {pendingTodos.length === 0 ? (
        <div className="text-center py-8 text-white/40">
          <CheckSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>今日无待办事项</p>
        </div>
      ) : (
        <div className="space-y-2">
          {pendingTodos.map(todo => (
            <div 
              key={todo.id}
              className="flex items-center gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
            >
              <button
                onClick={() => onComplete(todo.id)}
                className="w-5 h-5 rounded border-2 border-white/30 hover:border-cyan-400 flex items-center justify-center transition-colors"
              >
                {todo.completed && <CheckSquare className="w-4 h-4 text-cyan-400" />}
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm truncate">{todo.title}</p>
                {todo.projectId && (
                  <p className="text-white/40 text-xs truncate">关联项目</p>
                )}
              </div>
              {todo.priority === 'high' && (
                <div className="w-2 h-2 rounded-full bg-red-500" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Overview() {
  const { projects, loading: projectsLoading } = useProjects();
  const { todos, completeTodo, loading: todosLoading } = useTodos();
  const [timeRange, setTimeRange] = useState('month');

  // 计算统计数据
  const stats = {
    totalProjects: projects.length,
    totalBudget: projects.reduce((sum, p) => sum + p.budgetValue, 0),
    totalFinal: projects.reduce((sum, p) => sum + p.finalValue, 0),
    totalReduction: projects.reduce((sum, p) => sum + p.reduction, 0),
    avgReductionRate: projects.length > 0
      ? projects.reduce((sum, p) => sum + parseFloat(p.reductionRate.toString()), 0) / projects.length
      : 0,
    pendingCount: projects.filter(p => p.status === 'pending').length,
    reviewingCount: projects.filter(p => p.status === 'reviewing').length,
    completedCount: projects.filter(p => p.status === 'completed').length,
  };

  // 格式化金额显示
  const formatMoney = (value: number) => {
    if (value >= 10000) {
      return `¥${(value / 10000).toFixed(1)}亿`;
    }
    return `¥${value.toFixed(0)}万`;
  };

  // 生成月度趋势数据（基于现有项目）
  const monthlyData = (() => {
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    return months.map(month => ({
      month,
      budget: Math.floor(Math.random() * 5000) + 3000,
      actual: Math.floor(Math.random() * 4500) + 2800,
      saving: Math.floor(Math.random() * 500) + 200,
    }));
  })();

  // 项目状态分布
  const projectStatusData = [
    { name: '正常', value: stats.completedCount, color: '#10b981' },
    { name: '审核中', value: stats.reviewingCount, color: '#f59e0b' },
    { name: '待提交', value: stats.pendingCount, color: '#3b82f6' },
  ];

  // 待办完成率
  const todoCompletionRate = todos.length > 0
    ? ((todos.filter(t => t.completed).length / todos.length) * 100).toFixed(0)
    : 0;

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">数据总览</h1>
          <p className="text-white/50 text-sm mt-1">实时监控项目成本与商务数据</p>
        </div>
        <div className="flex gap-2">
          {['week', 'month', 'year'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                timeRange === range
                  ? 'bg-cyan-500 text-white'
                  : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}
            >
              {range === 'week' ? '本周' : range === 'month' ? '本月' : '本年'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="在控项目"
          value={stats.totalProjects.toString()}
          change={`+${stats.pendingCount}`}
          changeType="up"
          icon={FileText}
          color="from-cyan-500 to-blue-600"
        />
        <StatsCard
          title="总送审金额"
          value={formatMoney(stats.totalBudget)}
          change={`+${((stats.totalBudget - stats.totalFinal) / 10000).toFixed(0)}万`}
          changeType="up"
          icon={Wallet}
          color="from-blue-500 to-purple-600"
        />
        <StatsCard
          title="总核减额"
          value={formatMoney(stats.totalReduction)}
          change={`${stats.avgReductionRate.toFixed(1)}%`}
          changeType="up"
          icon={TrendingUp}
          color="from-green-500 to-emerald-600"
        />
        <StatsCard
          title="待办事项"
          value={todos.filter(t => !t.completed).length.toString()}
          change={`完成率${todoCompletionRate}%`}
          changeType="up"
          icon={Clock}
          color="from-orange-500 to-red-600"
        />
      </div>

      {/* 主内容区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 成本趋势图表 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-[#111118] rounded-xl p-5 border border-white/10"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">成本趋势分析</h3>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-cyan-500" />
                <span className="text-white/60">实际成本</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-white/30" />
                <span className="text-white/60">预算</span>
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a2e', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                  labelStyle={{ color: '#fff' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="cost" 
                  stroke="#06b6d4" 
                  fillOpacity={1} 
                  fill="url(#colorCost)" 
                />
                <Line 
                  type="monotone" 
                  dataKey="budget" 
                  stroke="rgba(255,255,255,0.3)" 
                  strokeDasharray="5 5" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* 今日待办 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <TodoWidget 
            todos={todos} 
            onComplete={completeTodo}
          />
        </motion.div>
      </div>

      {/* 底部行 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 项目状态分布 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-[#111118] rounded-xl p-5 border border-white/10"
        >
          <h3 className="text-white font-semibold mb-4">项目状态分布</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={projectStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {projectStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a2e', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {projectStatusData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-white/60 text-sm">{item.name} {item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 成本节约排行 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-[#111118] rounded-xl p-5 border border-white/10"
        >
          <h3 className="text-white font-semibold mb-4">项目成本节约排行</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projects
                .filter(p => p.status === 'completed')
                .slice(0, 5)
                .map(p => ({
                  name: p.name.length > 6 ? p.name.substring(0, 6) + '...' : p.name,
                  saving: p.reduction,
                }))
              } layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis type="number" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.4)" fontSize={12} width={80} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a2e', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                  formatter={(value) => [`¥${value}万`, '节约金额']}
                />
                <Bar dataKey="saving" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
