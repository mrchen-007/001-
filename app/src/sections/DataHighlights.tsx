import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { TrendingUp, Clock, Shield, Wallet, Target, Zap } from 'lucide-react';

interface CounterProps {
  end: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
}

function Counter({ end, suffix = '', prefix = '', duration = 2 }: CounterProps) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;

    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      
      // Easing function
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeOutQuart * end));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isInView, end, duration]);

  return (
    <span ref={ref}>
      {prefix}{count}{suffix}
    </span>
  );
}

const highlights = [
  {
    icon: Wallet,
    value: 4200,
    suffix: '万',
    prefix: '¥',
    label: '累计成本节约',
    description: '通过智能管控实现',
    color: 'from-green-500 to-emerald-600',
  },
  {
    icon: TrendingUp,
    value: 15,
    suffix: '%',
    label: '成本节约率',
    description: '平均项目成本下降',
    color: 'from-cyan-500 to-blue-600',
  },
  {
    icon: Clock,
    value: 3,
    suffix: 'x',
    label: '效率提升',
    description: '结算审核效率提升',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    icon: Shield,
    value: 98,
    suffix: '%',
    label: '合同合规率',
    description: '智能审核保障合规',
    color: 'from-purple-500 to-pink-600',
  },
  {
    icon: Target,
    value: 99,
    suffix: '.5%',
    label: '核算准确率',
    description: 'AI 辅助精准核算',
    color: 'from-orange-500 to-red-600',
  },
  {
    icon: Zap,
    value: 5,
    suffix: 'min',
    label: '预警响应',
    description: '异常情况即时推送',
    color: 'from-yellow-500 to-amber-600',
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
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

export default function DataHighlights() {
  return (
    <section id="data" className="py-24 relative">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/5 to-transparent pointer-events-none" />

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
            数据亮点
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
            用数据说话
            <span className="text-gradient"> 彰显管理成效</span>
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            数字化管理带来的显著成效，用真实数据证明价值
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {highlights.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                className="relative group"
              >
                <div className="bg-glass rounded-2xl p-8 border border-white/10 hover:border-cyan-500/30 transition-all duration-300 h-full">
                  {/* Icon */}
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>

                  {/* Value */}
                  <div className="mb-2">
                    <span className={`text-4xl sm:text-5xl font-bold bg-gradient-to-r ${item.color} bg-clip-text text-transparent`}>
                      <Counter 
                        end={item.value} 
                        suffix={item.suffix} 
                        prefix={item.prefix}
                      />
                    </span>
                  </div>

                  {/* Label */}
                  <h3 className="text-xl font-semibold text-white mb-2">{item.label}</h3>
                  <p className="text-white/50">{item.description}</p>

                  {/* Decorative corner */}
                  <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${item.color} opacity-10 rounded-tr-2xl rounded-bl-full`} />
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="text-center mt-16"
        >
          <p className="text-white/60 mb-4">
            数据截至 2024年12月，覆盖 28 个在建项目
          </p>
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 rounded-full border border-white/10">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm text-white/70">数据实时更新中</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
