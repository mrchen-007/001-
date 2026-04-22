import { motion } from 'framer-motion';
import { FileSignature, TrendingDown, ClipboardCheck, LineChart, CheckCircle2 } from 'lucide-react';

const workflowSteps = [
  {
    icon: FileSignature,
    title: '合同签订',
    description: '智能合同审核，风险条款识别',
    metrics: [
      { label: '审核效率', value: '↑ 80%' },
      { label: '风险识别', value: '98%' },
    ],
    color: 'cyan',
  },
  {
    icon: TrendingDown,
    title: '成本管控',
    description: '实时监控预警，偏差分析',
    metrics: [
      { label: '成本节约', value: '15%' },
      { label: '预警响应', value: '< 5min' },
    ],
    color: 'orange',
  },
  {
    icon: ClipboardCheck,
    title: '结算审核',
    description: 'AI 辅助核算，自动核对',
    metrics: [
      { label: '审核速度', value: '3x' },
      { label: '准确率', value: '99.5%' },
    ],
    color: 'green',
  },
  {
    icon: LineChart,
    title: '决策分析',
    description: '数据驱动决策，智能建议',
    metrics: [
      { label: '决策效率', value: '↑ 60%' },
      { label: '项目盈利', value: '↑ 12%' },
    ],
    color: 'purple',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

export default function Workflow() {
  return (
    <section id="workflow" className="py-24 relative">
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
            工作流程
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
            数字化商务管理
            <span className="text-gradient"> 全流程闭环</span>
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            从合同签订到决策分析，打造完整的数字化管理闭环
          </p>
        </motion.div>

        {/* Workflow Timeline */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="relative"
        >
          {/* Timeline Line */}
          <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-cyan-500/50 via-blue-500/50 to-purple-500/50 hidden sm:block" />

          <div className="space-y-12">
            {workflowSteps.map((step, index) => {
              const Icon = step.icon;
              const isEven = index % 2 === 0;
              
              return (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className={`relative flex flex-col md:flex-row items-start md:items-center gap-8 ${
                    isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  {/* Timeline Node */}
                  <div className="absolute left-8 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-cyan-500 border-4 border-[#0a0a0f] hidden sm:block z-10" />

                  {/* Content Card */}
                  <div className={`flex-1 ${isEven ? 'md:pr-16 md:text-right' : 'md:pl-16'}`}>
                    <div className="bg-glass rounded-2xl p-6 border border-white/10 hover:border-cyan-500/30 transition-all duration-300 group">
                      <div className={`flex items-center gap-4 mb-4 ${isEven ? 'md:flex-row-reverse' : ''}`}>
                        <div className={`w-12 h-12 rounded-xl bg-${step.color}-500/20 flex items-center justify-center`}>
                          <Icon className={`w-6 h-6 text-${step.color}-400`} />
                        </div>
                        <div className={isEven ? 'md:text-right' : ''}>
                          <span className="text-sm text-white/50">步骤 {index + 1}</span>
                          <h3 className="text-xl font-bold text-white">{step.title}</h3>
                        </div>
                      </div>
                      
                      <p className={`text-white/60 mb-4 ${isEven ? 'md:text-right' : ''}`}>
                        {step.description}
                      </p>

                      {/* Metrics */}
                      <div className={`flex gap-4 ${isEven ? 'md:justify-end' : ''}`}>
                        {step.metrics.map((metric, i) => (
                          <div
                            key={i}
                            className="bg-white/5 rounded-lg px-4 py-2 border border-white/10"
                          >
                            <span className="text-xs text-white/50 block">{metric.label}</span>
                            <span className="text-lg font-bold text-cyan-400">{metric.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Spacer for alternating layout */}
                  <div className="flex-1 hidden md:block" />
                </motion.div>
              );
            })}
          </div>

          {/* End Node */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="flex justify-center mt-12"
          >
            <div className="flex items-center gap-3 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-full px-6 py-3 border border-cyan-500/30">
              <CheckCircle2 className="w-5 h-5 text-cyan-400" />
              <span className="text-white font-medium">全流程数字化闭环</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
