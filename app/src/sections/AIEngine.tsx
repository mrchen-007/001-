import { motion } from 'framer-motion';
import { Sparkles, Brain, BarChart3, TrendingUp, AlertCircle, FileSearch, MessageSquare } from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: '多模态 AI 分析',
    description: '合同文本 + 数据图表 + 历史案例，全方位智能分析',
  },
  {
    icon: BarChart3,
    title: '成本预测模型',
    description: '基于历史数据训练，精准预测项目成本走势',
  },
  {
    icon: TrendingUp,
    title: '智能趋势分析',
    description: '自动识别成本异常，提前预警潜在风险',
  },
  {
    icon: AlertCircle,
    title: '风险智能识别',
    description: '合同条款、供应商信用、市场波动多维风险扫描',
  },
  {
    icon: FileSearch,
    title: '文档智能解析',
    description: '自动提取合同关键信息，生成结构化数据',
  },
  {
    icon: MessageSquare,
    title: 'AI 决策助手',
    description: '自然语言交互，快速获取商务决策建议',
  },
];

const chatMessages = [
  {
    type: 'user',
    content: '帮我分析高新区道路改造项目的成本风险',
  },
  {
    type: 'ai',
    content: '已分析项目「高新区道路改造」：\n✓ 当前成本执行率 78%\n✓ 预计总成本 ¥8600万\n⚠ 材料价格上涨风险（钢材 +15%）\n✓ 供应商履约评分 92/100\n建议：锁定钢材价格，提前采购',
  },
  {
    type: 'user',
    content: '生成月度成本分析报告',
  },
  {
    type: 'ai',
    content: '正在生成报告...\n📊 本月成本节约 ¥320万\n📈 较上月提升 8%\n🎯 重点项目：3个超支预警\n✅ 已导出 PDF 报告',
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

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

export default function AIEngine() {
  return (
    <section className="py-24 relative">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      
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
            AI 智能引擎
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
            多模态 AI
            <span className="text-gradient"> 深度融入每一步</span>
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            数据上传即刻触发多路并行分析，AI 助手全程陪伴决策
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left - Features List */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="space-y-4"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10 hover:border-cyan-500/30 hover:bg-white/10 transition-all duration-300 group"
                >
                  <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-cyan-500/30 transition-colors">
                    <Icon className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">{feature.title}</h3>
                    <p className="text-white/60 text-sm">{feature.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Right - AI Chat Interface */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="relative"
          >
            <div className="bg-glass rounded-2xl border border-white/10 overflow-hidden">
              {/* Chat Header */}
              <div className="bg-gradient-to-r from-cyan-500/20 to-blue-600/20 px-6 py-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">AI 商务助手</h3>
                    <p className="text-sm text-white/50">上下文感知 · 智能决策</p>
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
                {chatMessages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.2 }}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        message.type === 'user'
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                          : 'bg-white/10 text-white/90 border border-white/10'
                      }`}
                    >
                      <pre className="whitespace-pre-wrap text-sm font-sans">{message.content}</pre>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Chat Input */}
              <div className="p-4 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-white/5 rounded-full px-4 py-2 border border-white/10">
                    <span className="text-white/30 text-sm">输入问题或指令...</span>
                  </div>
                  <button className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center hover:scale-105 transition-transform">
                    <MessageSquare className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>
            </div>

            {/* Decorative elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-cyan-500/20 rounded-full blur-2xl" />
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-blue-600/20 rounded-full blur-2xl" />
          </motion.div>
        </div>

        {/* Bottom Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-16 flex flex-wrap justify-center gap-4"
        >
          {['端到端加密', '本地优先存储', '实时同步', '权限管控'].map((feature, index) => (
            <div
              key={index}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10"
            >
              <div className="w-2 h-2 rounded-full bg-cyan-400" />
              <span className="text-sm text-white/70">{feature}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
