import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, 
  AlertTriangle, 
  Calculator, 
  BarChart3, 
  Users, 
  Gavel,
  ArrowRight
} from 'lucide-react';

const capabilities = [
  {
    icon: FileText,
    title: '智能合同审核',
    description: 'AI 自动识别合同风险条款、付款条件、违约责任，上传即分析',
    color: 'from-cyan-500 to-blue-600',
    details: ['风险条款识别', '付款节点分析', '违约条款检测', '合规性评分'],
  },
  {
    icon: AlertTriangle,
    title: '成本预警系统',
    description: '实时监控项目成本，超支风险即时预警，多维度数据分析',
    color: 'from-orange-500 to-red-600',
    details: ['超支预警', '趋势预测', '偏差分析', '预警推送'],
  },
  {
    icon: Calculator,
    title: '结算智能核算',
    description: 'AI 辅助工程量计算，自动核对清单，结算审核效率提升 3 倍',
    color: 'from-green-500 to-emerald-600',
    details: ['工程量计算', '清单核对', '变更审核', '结算报告'],
  },
  {
    icon: BarChart3,
    title: '决策数据看板',
    description: '多维度经营分析，项目盈亏一目了然，支撑管理层科学决策',
    color: 'from-purple-500 to-pink-600',
    details: ['盈亏分析', '项目对比', '趋势图表', '决策建议'],
  },
  {
    icon: Users,
    title: '供应商信用评估',
    description: '动态信用评级体系，历史履约分析，智能推荐优质供应商',
    color: 'from-blue-500 to-indigo-600',
    details: ['信用评级', '履约分析', '风险预警', '智能推荐'],
  },
  {
    icon: Gavel,
    title: '招投标智能分析',
    description: '智能报价分析，竞争对手研判，辅助制定最优投标策略',
    color: 'from-yellow-500 to-amber-600',
    details: ['报价分析', '对手研判', '策略建议', '中标预测'],
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

function CapabilityCard({ capability }: { capability: typeof capabilities[0] }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const Icon = capability.icon;

  return (
    <motion.div
      variants={cardVariants}
      className="relative h-64 cursor-pointer group"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
      style={{ perspective: '1000px' }}
    >
      <div
        className={`relative w-full h-full transition-transform duration-500 ${
          isFlipped ? '[transform:rotateY(180deg)]' : ''
        }`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 bg-glass rounded-2xl p-6 border border-white/10 hover:border-cyan-500/50 transition-all duration-300"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${capability.color} flex items-center justify-center mb-4`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white mb-3">{capability.title}</h3>
          <p className="text-white/60 text-sm leading-relaxed">{capability.description}</p>
          <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
            <ArrowRight className="w-5 h-5 text-cyan-400" />
          </div>
        </div>

        {/* Back */}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${capability.color} rounded-2xl p-6`}
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <h3 className="text-xl font-bold text-white mb-4">{capability.title}</h3>
          <ul className="space-y-2">
            {capability.details.map((detail, i) => (
              <li key={i} className="flex items-center gap-2 text-white/90 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                {detail}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

export default function CoreCapabilities() {
  return (
    <section id="capabilities" className="py-24 relative">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-cyan-400 text-sm font-medium mb-4 tracking-wider">
            核心能力
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
            AI 驱动的
            <span className="text-gradient"> 六大核心能力</span>
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            从合同签订到结算审核，AI 贯穿商务管理全生命周期
          </p>
        </motion.div>

        {/* Capabilities Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {capabilities.map((capability, index) => (
            <CapabilityCard key={index} capability={capability} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
