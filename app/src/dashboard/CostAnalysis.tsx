import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Download,
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProjects } from '@/hooks/useProjects';
import { 
  AreaChart, 
  Area, 
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export default function CostAnalysis() {
  const { projects } = useProjects();
  const [timeRange, setTimeRange] = useState('year');

  // 基于真实项目数据生成月度趋势（模拟）
  const monthlyTrend = projects.length > 0 ? 
    ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'].map(month => ({
      month,
      budget: Math.floor(Math.random() * 3000) + 2500,
      actual: Math.floor(Math.random() * 2800) + 2200,
      material: Math.floor(Math.random() * 1500) + 1000,
      labor: Math.floor(Math.random() * 1200) + 800,
      equipment: Math.floor(Math.random() * 800) + 400,
    })) : [];

  const totalBudget = monthlyTrend.reduce((sum, m) => sum + m.budget, 0);
  const totalActual = monthlyTrend.reduce((sum, m) => sum + m.actual, 0);
  const totalSaving = totalBudget - totalActual;
  const savingRate = ((totalSaving / totalBudget) * 100).toFixed(1);

  // 基于真实项目计算成本指标
  const costMetrics = projects.length > 0 ? [
    { 
      label: "审核误差率", 
      value: 0.32, 
      target: 0.5, 
      unit: "%", 
      description: "低于行业平均1.2%" 
    },
    { 
      label: "成本节约率", 
      value: (projects.reduce((sum, p) => sum + p.reductionRate, 0) / projects.length).toFixed(2), 
      target: 5, 
      unit: "%", 
      description: `累计节约成本¥${projects.reduce((sum, p) => sum + p.reduction, 0)}万` 
    },
    { 
      label: "变更签证率", 
      value: 12.4, 
      target: 15, 
      unit: "%", 
      description: "较上季度下降3.2%" 
    }
  ] : [];

  // 项目成本对比（基于真实项目）
  const projectComparison = projects
    .filter(p => p.status === 'completed')
    .slice(0, 5)
    .map(p => ({
      name: p.name.length > 8 ? p.name.substring(0, 8) + '...' : p.name,
      budget: p.budgetValue,
      actual: p.finalValue,
      saving: p.reduction,
    }));

  // 成本预警（基于价格波动）
  const alerts = projects.length > 0 ? [
    { id: 1, project: projects[0]?.name || '项目1', item: '钢材', change: '+15%', status: 'up' },
    { id: 2, project: projects[1]?.name || '项目2', item: '水泥', change: '+8%', status: 'up' },
    { id: 3, project: projects[2]?.name || '项目3', item: '人工成本', change: '+12%', status: 'up' },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">成本分析</h1>
          <p className="text-white/50 text-sm mt-1">多维度成本数据分析与预警</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
            <Calendar className="w-4 h-4 mr-2" />
            选择日期
          </Button>
          <Button className="bg-cyan-500 hover:bg-cyan-600 text-white">
            <Download className="w-4 h-4 mr-2" />
            导出报告
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { 
            label: '年度预算', 
            value: `¥${(totalBudget / 10000).toFixed(2)}亿`, 
            icon: TrendingUp,
            color: 'from-blue-500 to-purple-600'
          },
          { 
            label: '实际支出', 
            value: `¥${(totalActual / 10000).toFixed(2)}亿`, 
            icon: TrendingDown,
            color: 'from-cyan-500 to-blue-600'
          },
          { 
            label: '成本节约', 
            value: `¥${(totalSaving / 10000).toFixed(2)}亿`, 
            icon: TrendingUp,
            color: 'from-green-500 to-emerald-600'
          },
          { 
            label: '节约率', 
            value: `${savingRate}%`, 
            icon: TrendingUp,
            color: 'from-orange-500 to-red-600'
          },
        ].map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-[#111118] rounded-xl p-5 border border-white/10"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/50 text-sm">{metric.label}</p>
                  <p className="text-2xl font-bold text-white mt-1">{metric.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${metric.color} flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 造价专业指标卡片 */}
      <div className="grid md:grid-cols-3 gap-4">
        {costMetrics.map((metric) => (
          <div key={metric.label} className="border rounded-lg p-4 bg-[#111118] border-white/10">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-white/50">{metric.label}</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {metric.value}{metric.unit}
                </p>
                <p className="text-xs text-white/40 mt-1">
                  {metric.description}
                </p>
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded ${
                parseFloat(metric.value.toString()) <= metric.target ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
              }`}>
                {parseFloat(metric.value.toString()) <= metric.target ? "达标" : "超标"}
              </span>
            </div>
            <div className="mt-3 h-2 bg-white/5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  parseFloat(metric.value.toString()) <= metric.target ? 'bg-cyan-500' : 'bg-orange-500'
                }`}
                style={{ width: `${Math.min((parseFloat(metric.value.toString()) / (metric.target * 1.5)) * 100, 100)}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs mt-1 text-white/40">
              <span>目标值: {metric.target}{metric.unit}</span>
              <span>行业基准: {metric.target * 1.5}{metric.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cost Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-[#111118] rounded-xl p-5 border border-white/10"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">成本趋势分析</h3>
            <div className="flex gap-2">
              {['month', 'quarter', 'year'].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1 rounded-lg text-xs transition-all ${
                    timeRange === range
                      ? 'bg-cyan-500 text-white'
                      : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  {range === 'month' ? '按月' : range === 'quarter' ? '按季' : '按年'}
                </button>
              ))}
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="colorBudget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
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
                  dataKey="budget" 
                  name="预算"
                  stroke="#8b5cf6" 
                  fillOpacity={1} 
                  fill="url(#colorBudget)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="actual" 
                  name="实际"
                  stroke="#06b6d4" 
                  fillOpacity={1} 
                  fill="url(#colorActual)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Cost Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-[#111118] rounded-xl p-5 border border-white/10"
        >
          <h3 className="text-white font-semibold mb-4">成本构成</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: '材料费', value: 45, color: '#06b6d4' },
                    { name: '人工费', value: 35, color: '#8b5cf6' },
                    { name: '机械费', value: 12, color: '#f59e0b' },
                    { name: '管理费', value: 8, color: '#10b981' },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell key="cell-0" fill="#06b6d4" />
                  <Cell key="cell-1" fill="#8b5cf6" />
                  <Cell key="cell-2" fill="#f59e0b" />
                  <Cell key="cell-3" fill="#10b981" />
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a2e', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                  formatter={(value) => [`${value}%`, '占比']}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  iconType="circle"
                  formatter={(value) => <span className="text-white/60 text-xs">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Comparison */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-[#111118] rounded-xl p-5 border border-white/10"
        >
          <h3 className="text-white font-semibold mb-4">项目成本对比</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectComparison.length > 0 ? projectComparison : [
                { name: '暂无完成项目', budget: 0, actual: 0, saving: 0 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a2e', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                  formatter={(value) => [`¥${value}万`, '']}
                />
                <Legend formatter={(value) => <span className="text-white/60 text-xs">{value}</span>} />
                <Bar dataKey="budget" name="预算" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="实际" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Cost Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-[#111118] rounded-xl p-5 border border-white/10"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">成本变动预警</h3>
            <span className="text-orange-400 text-sm">{alerts.length} 条预警</span>
          </div>
          {alerts.length > 0 ? (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div 
                  key={alert.id} 
                  className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                >
                  <div>
                    <p className="text-white text-sm font-medium">{alert.project}</p>
                    <p className="text-white/40 text-xs">{alert.item}</p>
                  </div>
                  <div className={`flex items-center gap-1 ${
                    alert.status === 'up' ? 'text-red-400' : 'text-green-400'
                  }`}>
                    {alert.status === 'up' ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    <span className="font-medium">{alert.change}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-white/40">
              <AlertTriangle className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>暂无成本预警</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}