import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Building2, 
  ArrowRight, 
  Sparkles, 
  TrendingUp, 
  Shield, 
  Zap,
  FileText,
  Calculator,
  AlertTriangle,
  BarChart3,
  Users,
  CheckCircle,
  Menu,
  X
} from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: '工程量清单智能审核',
    description: 'AI自动比对图纸，识别漏项、重复项、工程量偏差',
    stats: '审核效率提升60%，差错率降低85%'
  },
  {
    icon: AlertTriangle,
    title: '变更签证智能管理',
    description: '拍照上传→AI识别变更→自动套定额→生成签证单',
    stats: '处理周期从7天缩短至2天'
  },
  {
    icon: Calculator,
    title: '材料价差动态调整',
    description: '自动抓取信息价，一键生成材料价差调整表',
    stats: '调差计算从2天缩短至10分钟'
  },
  {
    icon: TrendingUp,
    title: '分包结算智能审核',
    description: 'AI自动比对合同清单，标记超量、重复项目',
    stats: '结算审减率平均15%，周期缩短70%'
  },
  {
    icon: BarChart3,
    title: '进度款支付智能管控',
    description: '根据进度自动计算应付金额，超付自动预警',
    stats: '杜绝超付，付款准确率99%'
  },
  {
    icon: Shield,
    title: '竣工结算一键生成',
    description: '汇总全过程资料，自动生成结算书初稿',
    stats: '编制周期从1个月缩短至1周'
  }
];

const stats = [
  { value: '15%', label: '平均成本节约' },
  { value: '98%', label: '合同合规率' },
  { value: '3x', label: '效率提升' },
  { value: '500+', label: '服务企业' }
];

const pricing = [
  {
    name: '免费版',
    price: '¥0',
    period: '/月',
    description: '适合个人体验',
    features: ['1个项目', '5次AI审核/月', '基础报表', '邮件支持'],
    cta: '免费开始',
    highlighted: false
  },
  {
    name: '专业版',
    price: '¥299',
    period: '/月',
    description: '适合小型团队',
    features: ['10个项目', '100次AI审核/月', '高级报表', '团队协作(5人)', '优先支持', 'API访问'],
    cta: '立即订阅',
    highlighted: true
  },
  {
    name: '企业版',
    price: '¥999',
    period: '/月',
    description: '适合大型企业',
    features: ['无限项目', '无限AI审核', '定制化服务', '专属客服', 'SLA保障', '私有部署'],
    cta: '联系销售',
    highlighted: false
  }
];

export function LandingPage() {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-white font-bold text-lg hidden sm:block">商务成本管控中心</span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-white/70 hover:text-white transition-colors">功能</a>
              <a href="#pricing" className="text-white/70 hover:text-white transition-colors">定价</a>
              <Link to="/login" className="text-white/70 hover:text-white transition-colors">登录</Link>
              <Link 
                to="/register" 
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white px-5 py-2 rounded-lg font-medium transition-all"
              >
                免费试用
              </Link>
            </div>

            <button 
              className="md:hidden text-white p-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-[#111118] border-t border-white/10 p-4">
            <a href="#features" className="block py-3 text-white/70">功能</a>
            <a href="#pricing" className="block py-3 text-white/70">定价</a>
            <Link to="/login" className="block py-3 text-white/70">登录</Link>
            <Link to="/register" className="block py-3 text-cyan-400">免费试用</Link>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px]" />
        
        <div className="max-w-7xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-cyan-400 mb-6">
                <Sparkles className="w-4 h-4" />
                AI 驱动 · 智能造价管理
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                商务成本
                <span className="text-gradient block">智能管控平台</span>
              </h1>
              
              <p className="text-lg text-white/70 mb-8 max-w-xl">
                融合 <span className="text-cyan-400">AI 智能分析</span> 与 <span className="text-cyan-400">大数据决策</span>，
                为施工单位打造从合同签订到结算审核的全流程数字化管控体系
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <button 
                  onClick={() => navigate('/register')}
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold px-8 py-4 rounded-xl transition-all flex items-center justify-center gap-2 group"
                >
                  免费试用
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button 
                  onClick={() => navigate('/login')}
                  className="border border-white/20 text-white hover:bg-white/10 px-8 py-4 rounded-xl transition-all"
                >
                  登录系统
                </button>
              </div>

              <div className="flex gap-8">
                {stats.slice(0, 3).map((stat, index) => (
                  <div key={index}>
                    <div className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</div>
                    <div className="text-sm text-white/50">{stat.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="bg-[#111118] border border-white/10 rounded-2xl p-6 shadow-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="ml-4 text-sm text-white/50">商务成本管控中心</span>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: '在控项目', value: '28' },
                      { label: '合同金额', value: '¥2.8亿' },
                      { label: '成本节约', value: '¥4200万' },
                      { label: '合规评分', value: '96分' }
                    ].map((item, i) => (
                      <div key={i} className="bg-white/5 rounded-lg p-4">
                        <p className="text-white/50 text-sm">{item.label}</p>
                        <p className="text-white font-bold text-lg">{item.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-white/5 rounded-lg p-4">
                    <p className="text-white/50 text-sm mb-2">月度成本趋势</p>
                    <div className="flex items-end gap-1 h-20">
                      {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map((h, i) => (
                        <div key={i} className="flex-1 bg-cyan-500/50 rounded-t" style={{ height: `${h}%` }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              AI 驱动的 <span className="text-gradient">六大核心能力</span>
            </h2>
            <p className="text-white/60 text-lg">从合同签订到结算审核，AI 贯穿造价管理全生命周期</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-[#111118] border border-white/10 rounded-2xl p-6 hover:border-cyan-500/30 transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center mb-4 group-hover:bg-cyan-500/30 transition-colors">
                    <Icon className="w-6 h-6 text-cyan-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-white/60 text-sm mb-4">{feature.description}</p>
                  <div className="flex items-center gap-2 text-green-400 text-sm">
                    <TrendingUp className="w-4 h-4" />
                    <span>{feature.stats}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              选择适合您的 <span className="text-gradient">套餐</span>
            </h2>
            <p className="text-white/60 text-lg">从免费试用开始，按需升级</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {pricing.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`rounded-2xl p-6 ${
                  plan.highlighted 
                    ? 'bg-gradient-to-b from-cyan-500/20 to-blue-600/20 border-2 border-cyan-500/50' 
                    : 'bg-[#111118] border border-white/10'
                }`}
              >
                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-bold text-white">{plan.price}</span>
                  <span className="text-white/50">{plan.period}</span>
                </div>
                <p className="text-white/60 text-sm mb-6">{plan.description}</p>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-white/70 text-sm">
                      <CheckCircle className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <button 
                  onClick={() => navigate(plan.name === '企业版' ? '/contact' : '/register')}
                  className={`w-full py-3 rounded-lg font-medium transition-all ${
                    plan.highlighted
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500'
                      : 'border border-white/20 text-white hover:bg-white/10'
                  }`}
                >
                  {plan.cta}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-semibold">商务成本管控中心</span>
            </div>
            <p className="text-white/40 text-sm">
              © 2024 商务成本管控中心. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
