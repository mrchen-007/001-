// ... existing code ...
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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

const monthlyTrend = [
  { month: '1月', budget: 3000, actual: 2800, material: 1200, labor: 1000, equipment: 600 },
  { month: '2月', budget: 3500, actual: 3200, material: 1400, labor: 1100, equipment: 700 },
  { month: '3月', budget: 3100, actual: 2900, material: 1300, labor: 1000, equipment: 600 },
  { month: '4月', budget: 3800, actual: 3500, material: 1500, labor: 1200, equipment: 800 },
  { month: '5月', budget: 3400, actual: 3100, material: 1400, labor: 1100, equipment: 600 },
  { month: '6月', budget: 4000, actual: 3800, material: 1600, labor: 1300, equipment: 900 },
  { month: '7月', budget: 3600, actual: 3400, material: 1500, labor: 1200, equipment: 700 },
  { month: '8月', budget: 3900, actual: 3600, material: 1600, labor: 1300, equipment: 700 },
  { month: '9月', budget: 3500, actual: 3200, material: 1400, labor: 1100, equipment: 700 },
  { month: '10月', budget: 4200, actual: 3900, material: 1700, labor: 1400, equipment: 800 },
  { month: '11月', budget: 3800, actual: 3500, material: 1500, labor: 1300, equipment: 700 },
  { month: '12月', budget: 4000, actual: 3700, material: 1600, labor: 1300, equipment: 800 },
];

const costBreakdown = [
  { name: '材料费', value: 45, color: '#06b6d4' },
  { name: '人工费', value: 35, color: '#8b5cf6' },
  { name: '机械费', value: 12, color: '#f59e0b' },
  { name: '管理费', value: 8, color: '#10b981' },
];

const projectComparison = [
  { name: '项目A', budget: 8600, actual: 7800, saving: 800 },
  { name: '项目B', budget: 25000, actual: 22800, saving: 2200 },
  { name: '项目C', budget: 15000, actual: 16200, saving: -1200 },
  { name: '项目D', budget: 12000, actual: 9800, saving: 2200 },
  { name: '项目E', budget: 3200, actual: 2800, saving: 400 },
];

const alerts = [
  { id: 1, project: '高新区道路改造', item: '钢材', change: '+15%', status: 'up' },
  { id: 2, project: '地铁3号线', item: '水泥', change: '+8%', status: 'up' },
  { id: 3, project: '商业综合体', item: '人工成本', change: '+12%', status: 'up' },
  { id: 4, project: '住宅小区', item: '机械租赁', change: '-5%', status: 'down' },
];

export default function CostAnalysis() {
  const [timeRange, setTimeRange] = useState('year');

  const totalBudget = monthlyTrend.reduce((sum, m) => sum + m.budget, 0);
  const totalActual = monthlyTrend.reduce((sum, m) => sum + m.actual, 0);
  const totalSaving = totalBudget - totalActual;
  const savingRate = ((totalSaving / totalBudget) * 100).toFixed(1);
  
  // 新增造价行业关键指标
  const costMetrics = [
    { 
      label: "审核误差率", 
      value: 0.32, 
      target: 0.5, 
      unit: "%", 
      description: "低于行业平均1.2%" 
    },
    { 
      label: "成本节约率", 
      value: 8.7, 
      target: 5, 
      unit: "%", 
      description: "累计节约成本¥235万" 
    },
    { 
      label: "变更签证率", 
      value: 12.4, 
      target: 15, 
      unit: "%", 
      description: "较上季度下降3.2%" 
    }
  ]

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

      // ... existing code ...

      {/* 新增造价专业指标卡片 */}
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
                metric.value <= metric.target ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
              }`}>
                {metric.value <= metric.target ? "达标" : "超标"}
              </span>
            </div>
            <div className="mt-3 h-2 bg-white/5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  metric.value <= metric.target ? 'bg-cyan-500' : 'bg-orange-500'
                }`}
                style={{ width: `${Math.min((metric.value / (metric.target * 1.5)) * 100, 100)}%` }}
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
                  data={costBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {costBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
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
              <BarChart data={projectComparison}>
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
                <Bar// ... existing code ...
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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

const monthlyTrend = [
  { month: '1月', budget: 3000, actual: 2800, material: 1200, labor: 1000, equipment: 600 },
  { month: '2月', budget: 3500, actual: 3200, material: 1400, labor: 1100, equipment: 700 },
  { month: '3月', budget: 3100, actual: 2900, material: 1300, labor: 1000, equipment: 600 },
  { month: '4月', budget: 3800, actual: 3500, material: 1500, labor: 1200, equipment: 800 },
  { month: '5月', budget: 3400, actual: 3100, material: 1400, labor: 1100, equipment: 600 },
  { month: '6月', budget: 4000, actual: 3800, material: 1600, labor: 1300, equipment: 900 },
  { month: '7月', budget: 3600, actual: 3400, material: 1500, labor: 1200, equipment: 700 },
  { month: '8月', budget: 3900, actual: 3600, material: 1600, labor: 1300, equipment: 700 },
  { month: '9月', budget: 3500, actual: 3200, material: 1400, labor: 1100, equipment: 700 },
  { month: '10月', budget: 4200, actual: 3900, material: 1700, labor: 1400, equipment: 800 },
  { month: '11月', budget: 3800, actual: 3500, material: 1500, labor: 1300, equipment: 700 },
  { month: '12月', budget: 4000, actual: 3700, material: 1600, labor: 1300, equipment: 800 },
];

const costBreakdown = [
  { name: '材料费', value: 45, color: '#06b6d4' },
  { name: '人工费', value: 35, color: '#8b5cf6' },
  { name: '机械费', value: 12, color: '#f59e0b' },
  { name: '管理费', value: 8, color: '#10b981' },
];

const projectComparison = [
  { name: '项目A', budget: 8600, actual: 7800, saving: 800 },
  { name: '项目B', budget: 25000, actual: 22800, saving: 2200 },
  { name: '项目C', budget: 15000, actual: 16200, saving: -1200 },
  { name: '项目D', budget: 12000, actual: 9800, saving: 2200 },
  { name: '项目E', budget: 3200, actual: 2800, saving: 400 },
];

const alerts = [
  { id: 1, project: '高新区道路改造', item: '钢材', change: '+15%', status: 'up' },
  { id: 2, project: '地铁3号线', item: '水泥', change: '+8%', status: 'up' },
  { id: 3, project: '商业综合体', item: '人工成本', change: '+12%', status: 'up' },
  { id: 4, project: '住宅小区', item: '机械租赁', change: '-5%', status: 'down' },
];

export default function CostAnalysis() {
  const [timeRange, setTimeRange] = useState('year');

  const totalBudget = monthlyTrend.reduce((sum, m) => sum + m.budget, 0);
  const totalActual = monthlyTrend.reduce((sum, m) => sum + m.actual, 0);
  const totalSaving = totalBudget - totalActual;
  const savingRate = ((totalSaving / totalBudget) * 100).toFixed(1);
  
  // 新增造价行业关键指标
  const costMetrics = [
    { 
      label: "审核误差率", 
      value: 0.32, 
      target: 0.5, 
      unit: "%", 
      description: "低于行业平均1.2%" 
    },
    { 
      label: "成本节约率", 
      value: 8.7, 
      target: 5, 
      unit: "%", 
      description: "累计节约成本¥235万" 
    },
    { 
      label: "变更签证率", 
      value: 12.4, 
      target: 15, 
      unit: "%", 
      description: "较上季度下降3.2%" 
    }
  ]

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

      // ... existing code ...

      {/* 新增造价专业指标卡片 */}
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
                metric.value <= metric.target ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
              }`}>
                {metric.value <= metric.target ? "达标" : "超标"}
              </span>
            </div>
            <div className="mt-3 h-2 bg-white/5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  metric.value <= metric.target ? 'bg-cyan-500' : 'bg-orange-500'
                }`}
                style={{ width: `${Math.min((metric.value / (metric.target * 1.5)) * 100, 100)}%` }}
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
                  data={costBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {costBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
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
              <BarChart data={projectComparison}>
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
        </motion.div>
      </div>
    </div>
  );
}
// ... existing code ...