import { motion } from 'framer-motion';
import { ArrowRight, Building2, Shield, Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CTAProps {
  onEnterSystem: () => void;
}

export default function CTA({ onEnterSystem }: CTAProps) {
  return (
    <section className="py-24 relative">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/10 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {/* Logo */}
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center glow-cyan"
          >
            <Building2 className="w-10 h-10 text-white" />
          </motion.div>

          {/* Title */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
            开始使用
            <span className="text-gradient"> 商务成本管控中心</span>
          </h2>

          {/* Description */}
          <p className="text-lg text-white/60 mb-8 max-w-2xl mx-auto">
            无需复杂部署，数据安全存储，打开浏览器即可开始数字化商务管理之旅
          </p>

          {/* CTA Button */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              onClick={onEnterSystem}
              size="lg"
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold px-10 py-7 text-lg glow-cyan transition-all duration-300 group"
            >
              立即进入系统
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap justify-center gap-6 mt-12"
          >
            <div className="flex items-center gap-2 text-white/50">
              <Shield className="w-5 h-5" />
              <span className="text-sm">数据安全加密</span>
            </div>
            <div className="flex items-center gap-2 text-white/50">
              <Code2 className="w-5 h-5" />
              <span className="text-sm">企业级架构</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="mt-24 pt-8 border-t border-white/10"
        >
          <p className="text-white/40 text-sm">
            商务成本管控中心 · 智能数字化管理平台
          </p>
          <p className="text-white/30 text-xs mt-2">
            基于 React · TypeScript · Tailwind CSS · AI 多模态构建
          </p>
        </motion.div>
      </div>
    </section>
  );
}
