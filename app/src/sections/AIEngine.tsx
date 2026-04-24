// ... existing code ...
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  Brain, 
  BarChart3, 
  TrendingUp, 
  AlertCircle, 
  FileSearch, 
  MessageSquare,
  FileText,
  Calculator,
  ScanLine,
  Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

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

// 新增造价行业专用功能
const industryTools = [
  {
    id: "boq-review",
    icon: FileText,
    title: "清单智能审核",
    description: "自动识别漏项/重复项，误差率<0.5%",
    action: "上传GBQ文件进行智能审核"
  },
  {
    id: "cost-calc",
    icon: Calculator,
    title: "快速成本测算",
    description: "基于历史数据的智能成本估算",
    action: "输入项目参数获取测算结果"
  },
  {
    id: "contract-check",
    icon: ScanLine,
    title: "合同条款审查",
    description: "识别风险条款，保障权益",
    action: "粘贴合同条款进行审查"
  },
  {
    id: "regulation-search",
    icon: Search,
    title: "政策法规查询",
    description: "最新定额标准与地方政策",
    action: "搜索最新造价政策"
  }
];

// 新增造价行业使用案例
const useCases = [
  {
    title: "工程量清单审核案例",
    content: "某商业综合体项目（建筑面积8.5万㎡），AI审核发现：\n• 漏项：地下室防水工程（价值¥28.6万）\n• 重复项：电气配管（多计320m）\n• 工程量偏差：土方工程（偏差率4.2%）\n审核节约成本¥53.8万，误差率从1.8%降至0.4%"
  },
  {
    title: "合同条款审查案例",
    content: "某EPC项目合同审查发现：\n• 风险条款：价格调整范围仅±3%（行业标准±5%）\n• 付款节点：预付款比例低于行业标准\n• 变更流程：缺少明确时限规定\n建议修改后为业主避免潜在损失¥120万"
  }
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
    <section className="py-16 bg-[#0a0a12]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block text-cyan-400 text-sm font-medium mb-4 tracking-wider">
            造价AI智能助手
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            造价AI智能助手 <span className="text-cyan-400">| 专业版</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            专为造价师打造的智能工具集，集成最新行业规范与AI审核能力
          </p>
        </motion.div>

        {/* 行业专用工具卡片 */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {industryTools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="border rounded-xl p-6 hover:shadow-lg hover:shadow-cyan-500/10 transition-shadow bg-[#111118] border-white/10"
              >
                <div className="w-12 h-12 rounded-lg bg-cyan-500/10 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{tool.title}</h3>
                <p className="text-white/60 mb-4 text-sm">{tool.description}</p>
                <Button 
                  variant="outline" 
                  className="w-full border-white/20 text-white hover:bg-white/10"
                >
                  {tool.action}
                </Button>
              </motion.div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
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
            <div className="bg-[#111118] rounded-2xl border border-white/10 overflow-hidden">
              {/* AI功能选项卡 */}
              <Tabs defaultValue="boq-review" className="w-full">
                <TabsList className="grid w-full grid-cols-4 p-1 bg-white/5">
                  {industryTools.map((tool) => (
                    <TabsTrigger 
                      key={tool.id} 
                      value={tool.id}
                      className="text-sm text-white/70 data-[state=active]:text-cyan-400 data-[state=active]:bg-white/10 transition-colors"
                    >
                      {tool.title}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {/* 清单审核功能 */}
                <TabsContent value="boq-review" className="p-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">
                        上传工程量清单文件
                      </label>
                      <div className="border-2 border-dashed rounded-lg p-8 text-center bg-white/5">
                        <FileText className="w-12 h-12 mx-auto text-cyan-400 mb-3" />
                        <p className="text-sm text-white/50 mb-2">
                          支持 GBQ、QDZ、Excel 格式文件
                        </p>
                        <Button className="bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border-cyan-500/30">
                          选择文件
                        </Button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">
                        审核参数设置
                      </label>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-white/50 mb-1">地区定额标准</p>
                          <Select defaultValue="gb-2013">
                            <SelectTrigger className="bg-white/5 border-white/10 text-white hover:bg-white/10">
                              <SelectValue placeholder="选择定额标准" className="text-white" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#111118] border-white/10">
                              <SelectItem value="gb-2013" className="text-white hover:bg-white/10">国家标准 2013</SelectItem>
                              <SelectItem value="bj-2020" className="text-white hover:bg-white/10">北京定额 2020</SelectItem>
                              <SelectItem value="sh-2022" className="text-white hover:bg-white/10">上海定额 2022</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <p className="text-sm text-white/50 mb-1">审核深度</p>
                          <Select defaultValue="standard">
                            <SelectTrigger className="bg-white/5 border-white/10 text-white hover:bg-white/10">
                              <SelectValue placeholder="选择审核深度" className="text-white" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#111118] border-white/10">
                              <SelectItem value="basic" className="text-white hover:bg-white/10">基础审核</SelectItem>
                              <SelectItem value="standard" className="text-white hover:bg-white/10">标准审核</SelectItem>
                              <SelectItem value="deep" className="text-white hover:bg-white/10">深度审核</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                    <Button className="w-full py-6 text-lg bg-cyan-500 hover:bg-cyan-600 text-white">
                      <ScanLine className="mr-2 h-5 w-5" />
                      开始智能审核
                    </Button>
                  </div>
                </TabsContent>

                {/* 成本测算功能 */}
                <TabsContent value="cost-calc" className="p-6">
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">
                          项目类型
                        </label>
                        <Select defaultValue="commercial">
                          <SelectTrigger className="bg-white/5 border-white/10 text-white hover:bg-white/10">
                            <SelectValue placeholder="选择项目类型" className="text-white" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#111118] border-white/10">
                            <SelectItem value="commercial" className="text-white hover:bg-white/10">商业建筑</SelectItem>
                            <SelectItem value="residential" className="text-white hover:bg-white/10">住宅建筑</SelectItem>
                            <SelectItem value="industrial" className="text-white hover:bg-white/10">工业建筑</SelectItem>
                            <SelectItem value="municipal" className="text-white hover:bg-white/10">市政工程</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">
                          建筑面积(㎡)
                        </label>
                        <Input 
                          type="number" 
                          placeholder="输入建筑面积" 
                          className="bg-white/5 border-white/10 text-white"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">
                        项目特征
                      </label>
                      <div className="grid md:grid-cols-3 gap-2">
                        {['高层', '地下室', '精装修', '钢结构', '装配式', 'BIM应用'].map((feature, index) => (
                          <Badge 
                            key={index}
                            variant="outline"
                            className="cursor-pointer hover:bg-white/10 px-3 py-1.5 text-sm bg-white/5 text-white border-white/10"
                          >
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <Button className="w-full py-6 text-lg bg-cyan-500 hover:bg-cyan-600 text-white">
                      <Calculator className="mr-2 h-5 w-5" />
                      开始成本测算
                    </Button>
                    
                    <div className="mt-4 p-4 bg-white/5 rounded-lg">
                      <h4 className="text-white font-semibold mb-2">测算结果示例</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-white/70">估算总成本</span>
                          <span className="text-2xl font-bold text-cyan-400">¥5,860万</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/70">单位造价</span>
                          <span className="text-lg text-white">¥4,850/㎡</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/70">行业参考范围</span>
                          <span className="text-white">¥4,500-5,200/㎡</span>
                        </div>
                        <div className="mt-3 pt-3 border-t border-white/10">
                          <p className="text-sm text-white/60">基于12个类似项目数据，置信度92%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* 合同审查功能 */}
                <TabsContent value="contract-check" className="p-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">
                        合同条款内容
                      </label>
                      <textarea 
                        className="w-full h-40 p-4 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                        placeholder="粘贴需要审查的合同条款内容..."
                      ></textarea>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">
                          项目类型
                        </label>
                        <Select defaultValue="epp">
                          <SelectTrigger className="bg-white/5 border-white/10 text-white hover:bg-white/10">
                            <SelectValue placeholder="选择项目类型" className="text-white" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#111118] border-white/10">
                            <SelectItem value="epp" className="text-white hover:bg-white/10">EPC总承包</SelectItem>
                            <SelectItem value="construction" className="text-white hover:bg-white/10">施工总承包</SelectItem>
                            <SelectItem value="consulting" className="text-white hover:bg-white/10">全过程咨询</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">
                          合同金额
                        </label>
                        <Input 
                          type="text" 
                          placeholder="输入合同金额" 
                          className="bg-white/5 border-white/10 text-white"
                        />
                      </div>
                    </div>
                    
                    <Button className="w-full py-6 text-lg bg-cyan-500 hover:bg-cyan-600 text-white">
                      <ScanLine className="mr-2 h-5 w-5" />
                      开始合同审查
                    </Button>
                    
                    <div className="mt-4 p-4 bg-white/5 rounded-lg">
                      <h4 className="text-white font-semibold mb-2">审查结果示例</h4>
                      <div className="space-y-3">
                        <div className="flex items-start">
                          <AlertCircle className="w-5 h-5 text-red-400 mt-1 mr-2" />
                          <div>
                            <p className="font-medium text-white">价格调整条款风险</p>
                            <p className="text-sm text-white/60">价格调整范围仅±3%（行业标准±5%）</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <AlertCircle className="w-5 h-5 text-orange-400 mt-1 mr-2" />
                          <div>
                            <p className="font-medium text-white">付款节点问题</p>
                            <p className="text-sm text-white/60">预付款比例低于行业标准，建议提高至20%</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <AlertCircle className="w-5 h-5 text-orange-400 mt-1 mr-2" />
                          <div>
                            <p className="font-medium text-white">变更流程缺失</p>
                            <p className="text-sm text-white/60">缺少明确时限规定，建议增加14天响应时限</p>
                          </div>
                        </div>
                        <Separator className="my-2" />
                        <p className="text-sm text-cyan-400">建议修改后为业主避免潜在损失¥120万</p>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* 政策查询功能 */}
                <TabsContent value="regulation-search" className="p-6">
                  <div className="space-y-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50" />
                      <Input 
                        type="text" 
                        placeholder="搜索最新造价政策..." 
                        className="pl-10 bg-white/5 border-white/10 text-white h-12"
                      />
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">
                          地区选择
                        </label>
                        <Select defaultValue="national">
                          <SelectTrigger className="bg-white/5 border-white/10 text-white hover:bg-white/10">
                            <SelectValue placeholder="选择地区" className="text-white" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#111118] border-white/10">
                            <SelectItem value="national" className="text-white hover:bg-white/10">国家标准</SelectItem>
                            <SelectItem value="beijing" className="text-white hover:bg-white/10">北京市</SelectItem>
                            <SelectItem value="shanghai" className="text-white hover:bg-white/10">上海市</SelectItem>
                            <SelectItem value="guangdong" className="text-white hover:bg-white/10">广东省</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">
                          政策类型
                        </label>
                        <Select defaultValue="all">
                          <SelectTrigger className="bg-white/5 border-white/10 text-white hover:bg-white/10">
                            <SelectValue placeholder="选择政策类型" className="text-white" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#111118] border-white/10">
                            <SelectItem value="all" className="text-white hover:bg-white/10">全部类型</SelectItem>
                            <SelectItem value="standard" className="text-white hover:bg-white/10">定额标准</SelectItem>
                            <SelectItem value="regulation" className="text-white hover:bg-white/10">政策法规</SelectItem>
                            <SelectItem value="guideline" className="text-white hover:bg-white/10">技术指南</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                      {[1,2,3,4,5].map((item) => (
                        <div 
                          key={item} 
                          className="p-3 bg-white/5 rounded-lg border border-white/10 hover:border-cyan-500/30 transition-colors cursor-pointer"
                        >
                          <h4 className="font-medium text-white mb-1">关于调整建设工程计价标准的通知（京建发〔2024〕15号）</h4>
                          <p className="text-sm text-white/60">发布日期：2024-03-15 | 实施日期：2024-04-01</p>
                          <div className="mt-2 flex flex-wrap gap-1">
                            <Badge variant="outline" className="px-2 bg-white/5 text-white border-white/10">人工费调整</Badge>
                            <Badge variant="outline" className="px-2 bg-white/5 text-white border-white/10">材料价格</Badge>
                            <Badge variant="outline" className="px-2 bg-white/5 text-white border-white/10">机械费</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <Button className="w-full py-3 text-sm bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border-cyan-500/30">
                      加载更多政策
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </motion.div>
        </div>

        {/* 使用案例展示 */}
        <div className="mt-12 bg-[#111118] rounded-xl p-6 border border-white/10">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            典型应用场景
            <Separator className="ml-4 flex-1 bg-white/10" />
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            {useCases.map((useCase, index) => (
              <div key={index} className="bg-white/5 p-4 rounded-lg">
                <h4 className="font-semibold text-white mb-2">{useCase.title}</h4>
                <p className="text-white/60 text-sm whitespace-pre-line">{useCase.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-8 flex flex-wrap justify-center gap-4"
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
// ... existing code ...