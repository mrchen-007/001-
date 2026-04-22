import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Wallet, 
  FileText, 
  ArrowUpRight,
  ArrowDownRight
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

const statsCards = [
  {
    title: '在控项目',
    value: '28',
    change: '+3',
    changeType: 'up',
    icon: FolderIcon,
    color: 'from-cyan-500 to-blue-600',
  },
  {
    title: '合同金额',
    value: '¥2.8亿',
    change: '+12%',
    changeType: 'up',
    icon: Wallet,
    color: 'from-blue-500 to-purple-600',
  },
  {
    title: '成本节约',
    value: '¥4200万',
    change: '+15%',
    changeType: 'up',
    icon: TrendingUp,
    color: 'from-green-500 to-emerald-600',
  },
  {
    title: '待审合同',
    value: '12',
    change: '-2',
    changeType: 'down',
    icon: FileText,
    color: 'from-orange-500 to-red-600',
  },
];

const monthlyData = [
  { month: '1月', cost: 2800, budget: 3000, saving: 200 },
  { month: '2月', cost: 3200, budget: 3500, saving: 300 },
  { month: '3月', cost: 2900, budget: 3100, saving: 200 },
  { month: '4月', cost: 3500, budget: 3800, saving: 300 },
  { month: '5月', cost: 3100, budget: 3400, saving: 300 },
  { month: '6月', cost: 3800, budget: 4000, saving: 200 },
  { month: '7月', cost: 3400, budget: 3600, saving: 200 },
  { month: '8月', cost: 3600, budget: 3900, saving: 300 },
  { month: '9月', cost: 3200, budget: 3500, saving: 300 },
  { month: '10月', cost: 3900, budget: 4200, saving: 300 },
  { month: '11月', cost: 3500, budget: 3800, saving: 300 },
  { month: '12月', cost: 3700, budget: 4000, saving: 300 },
];

const projectStatusData = [
  { name: '正常', value: 18, color: '#10b981' },
  { name: '预警', value: 6, color: '#f59e0b' },
  { name: '超支', value: 4, color: '#ef4444' },
];

const recentAlerts = [
  { id: 1, project: '高新区道路改造', type: 'warning', message: '材料成本上涨15%', time: '10分钟前' },
  { id: 2, project: '地铁3号线延伸段', type: 'danger', message: '人工成本超支8%', time: '30分钟前' },
  { id: 3, project: '商业综合体', type: 'info', message: '合同变更待审核', time: '1小时前' },
  { id: 4, project: '住宅小区', type: 'success', message: '结算审核完成', time: '2小时前' },
];

function FolderIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>
    </svg>
  );
}

export default function Overview() {
  const [timeRange, setTimeRange] = useState('month');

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
        {statsCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-[#111118] rounded-xl p-5 border border-white/10 hover:border-cyan-500/30 transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-white/50 text-sm">{card.title}</p>
                  <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
                  <div className={`flex items-center gap-1 mt-2 text-sm ${
                    card.changeType === 'up' ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {card.changeType === 'up' ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4" />
                    )}
                    <span>{card.change}</span>
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cost Trend Chart */}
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

        {/* Project Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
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
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cost Saving by Project */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-[#111118] rounded-xl p-5 border border-white/10"
        >
          <h3 className="text-white font-semibold mb-4">项目成本节约排行</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: '项目A', saving: 850 },
                { name: '项目B', saving: 720 },
                { name: '项目C', saving: 680 },
                { name: '项目D', saving: 540 },
                { name: '项目E', saving: 420 },
              ]} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis type="number" stroke="rgba(255,255,255,0.4)" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.4)" fontSize={12} />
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

        {/* Recent Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-[#111118] rounded-xl p-5 border border-white/10"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">最新预警</h3>
            <button className="text-cyan-400 text-sm hover:underline">查看全部</button>
          </div>
          <div className="space-y-3">
            {recentAlerts.map((alert) => (
              <div 
                key={alert.id} 
                className="flex items-start gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  alert.type === 'warning' ? 'bg-orange-500' :
                  alert.type === 'danger' ? 'bg-red-500' :
                  alert.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
                }`} />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium text-sm">{alert.project}</span>
                    <span className="text-white/40 text-xs">{alert.time}</span>
                  </div>
                  <p className="text-white/60 text-sm mt-1">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
