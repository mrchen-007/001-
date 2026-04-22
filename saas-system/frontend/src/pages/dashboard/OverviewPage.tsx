import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  FolderKanban, 
  FileText, 
  TrendingUp, 
  Sparkles,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { projectsApi } from '../../api/projects';
import { contractsApi } from '../../api/contracts';
import { subscriptionsApi } from '../../api/subscriptions';
import { Link } from 'react-router-dom';

export function OverviewPage() {
  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.getProjects()
  });

  const { data: contractsData } = useQuery({
    queryKey: ['contracts'],
    queryFn: () => contractsApi.getContracts()
  });

  const { data: subscriptionData } = useQuery({
    queryKey: ['subscription'],
    queryFn: () => subscriptionsApi.getCurrentSubscription()
  });

  const projects = projectsData?.data || [];
  const contracts = contractsData?.data || [];
  const subscription = subscriptionData?.data;

  const stats = [
    {
      title: '在控项目',
      value: projects.length.toString(),
      change: '+2',
      trend: 'up',
      icon: FolderKanban,
      color: 'from-cyan-500 to-blue-600'
    },
    {
      title: '待审合同',
      value: contracts.filter(c => c.status === 'PENDING').length.toString(),
      change: '+3',
      trend: 'up',
      icon: FileText,
      color: 'from-orange-500 to-red-600'
    },
    {
      title: '本月AI审核',
      value: (subscription?.usage?.aiRequests || 0).toString(),
      change: `/${subscription?.limits?.aiRequestLimit || 5}`,
      trend: 'neutral',
      icon: Sparkles,
      color: 'from-purple-500 to-pink-600'
    },
    {
      title: '成本节约',
      value: '¥420万',
      change: '+15%',
      trend: 'up',
      icon: TrendingUp,
      color: 'from-green-500 to-emerald-600'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">数据总览</h1>
        <p className="text-white/50 text-sm mt-1">实时监控项目成本与商务数据</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-[#111118] rounded-xl p-5 border border-white/10"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-white/50 text-sm">{stat.title}</p>
                  <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                  <div className={`flex items-center gap-1 mt-2 text-sm ${
                    stat.trend === 'up' ? 'text-green-400' : 
                    stat.trend === 'down' ? 'text-red-400' : 'text-white/50'
                  }`}>
                    {stat.trend === 'up' && <ArrowUpRight className="w-4 h-4" />}
                    {stat.trend === 'down' && <ArrowDownRight className="w-4 h-4" />}
                    <span>{stat.change}</span>
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Projects */}
      <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-white font-semibold">最近项目</h3>
          <Link to="/dashboard/projects" className="text-cyan-400 text-sm hover:underline">
            查看全部
          </Link>
        </div>
        <div className="divide-y divide-white/5">
          {projects.slice(0, 5).map((project) => (
            <div key={project.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
              <div>
                <p className="text-white font-medium">{project.name}</p>
                <p className="text-white/40 text-sm">{project.code}</p>
              </div>
              <div className="text-right">
                <p className="text-white">¥{(project.budget / 10000).toFixed(0)}万</p>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  project.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400' :
                  project.status === 'PAUSED' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-white/10 text-white/60'
                }`}>
                  {project.status === 'ACTIVE' ? '进行中' :
                   project.status === 'PAUSED' ? '已暂停' :
                   project.status === 'COMPLETED' ? '已完成' : '草稿'}
                </span>
              </div>
            </div>
          ))}
          {projects.length === 0 && (
            <div className="p-8 text-center text-white/40">
              暂无项目，<Link to="/dashboard/projects" className="text-cyan-400 hover:underline">创建第一个项目</Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent Contracts */}
      <div className="bg-[#111118] rounded-xl border border-white/10 overflow-hidden">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-white font-semibold">待审合同</h3>
          <Link to="/dashboard/contracts" className="text-cyan-400 text-sm hover:underline">
            查看全部
          </Link>
        </div>
        <div className="divide-y divide-white/5">
          {contracts.filter(c => c.status === 'PENDING').slice(0, 5).map((contract) => (
            <div key={contract.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
              <div>
                <p className="text-white font-medium">{contract.name}</p>
                <p className="text-white/40 text-sm">{contract.party}</p>
              </div>
              <div className="text-right">
                <p className="text-white">¥{(contract.amount / 10000).toFixed(0)}万</p>
                <span className="text-xs px-2 py-1 rounded-full bg-orange-500/20 text-orange-400">
                  待审核
                </span>
              </div>
            </div>
          ))}
          {contracts.filter(c => c.status === 'PENDING').length === 0 && (
            <div className="p-8 text-center text-white/40">
              暂无待审合同
            </div>
          )}
        </div>
      </div>

      {/* Subscription Status */}
      {subscription && (
        <div className="bg-gradient-to-r from-cyan-500/10 to-blue-600/10 rounded-xl p-5 border border-cyan-500/30">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold">当前套餐: {subscription.subscription?.plan || '免费版'}</h3>
              <p className="text-white/60 text-sm mt-1">
                AI审核用量: {subscription.usage.aiRequests} / {subscription.limits.aiRequestLimit === -1 ? '无限' : subscription.limits.aiRequestLimit}
              </p>
            </div>
            <Link 
              to="/dashboard/subscription" 
              className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
            >
              升级套餐
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
