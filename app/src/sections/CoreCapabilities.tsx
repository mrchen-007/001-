// ... existing code ...
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, 
  Ruler, 
  Calculator, 
  ScanLine,
  FileText,
  Search,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

export default function CoreCapabilities() {
  // 新增造价行业专业能力矩阵
  const professionalSkills = [
    {
      category: "土建工程",
      skills: [
        { name: "工程量清单编制", level: 95, certified: true },
        { name: "钢筋算量", level: 90, certified: true },
        { name: "BIM算量", level: 85, certified: false }
      ]
    },
    {
      category: "安装工程",
      skills: [
        { name: "给排水", level: 88, certified: true },
        { name: "电气", level: 85, certified: true },
        { name: "暖通", level: 80, certified: false }
      ]
    },
    {
      category: "市政工程",
      skills: [
        { name: "道路工程", level: 92, certified: true },
        { name: "管网工程", level: 87, certified: true },
        { name: "景观绿化", level: 75, certified: false }
      ]
    }
  ]

  // 新增求职核心价值数据
  const jobHighlights = {
    totalValue: "¥876万",
    totalValueDesc: "累计审核项目金额（2023-2024）",
    totalValueDetail: "覆盖12个大型公建项目，平均误差率<0.5%",
    
    savingRate: "15.2%",
    savingRateDesc: "平均成本节约率",
    savingRateDetail: "通过精细化审核累计节约成本¥133万",
    
    certifications: [
      "一级造价工程师",
      "BIM高级建模师",
      "全过程咨询师",
      "广联达认证专家",
      "2023年度优秀造价师"
    ]
  }

  return (
    <section className="py-16 bg-[#0a0a12]">
      <div className="container mx-auto px-4 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            专业能力矩阵 <span className="text-cyan-400">| 造价师核心竞争力</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            基于行业标准的专业能力评估体系，量化展示各领域专业水平
          </p>
        </motion.div>

        {/* 专业能力矩阵 */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
          {professionalSkills.map((category) => (
            <motion.div
              key={category.category}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-[#111118] rounded-xl p-6 border border-white/10 hover:border-cyan-500/30 transition-colors"
            >
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                {category.category}
                <Separator className="ml-4 flex-1 bg-white/10" />
              </h3>
              
              <div className="space-y-5">
                {category.skills.map((skill) => (
                  <div key={skill.name}>
                    <div className="flex justify-between mb-1">
                      <span className="font-medium text-white">{skill.name}</span>
                      <div className="flex items-center">
                        <span className="text-sm text-cyan-300 mr-2">
                          {skill.level}%
                        </span>
                        {skill.certified && (
                          <Badge variant="secondary" className="text-xs bg-cyan-500/10 text-cyan-300 border-cyan-500/20">
                            已认证
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Progress
                      value={skill.level}
                      className="h-2 bg-white/5 [&>div]:bg-cyan-400"
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* 求职核心价值展示 */}
        <div className="mt-8 bg-[#111118] rounded-xl p-8 border border-cyan-500/20 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-6"
          >
            <h3 className="text-2xl font-bold text-white mb-2 flex items-center justify-center">
              求职核心价值 <span className="text-cyan-400 ml-2">| 量化成果展示</span>
            </h3>
          </motion.div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-[#0a0a12] p-5 rounded-lg border border-white/5"
            >
              <div className="text-3xl md:text-4xl font-bold text-cyan-400 mb-2">{jobHighlights.totalValue}</div>
              <p className="text-white mb-1">{jobHighlights.totalValueDesc}</p>
              <p className="text-white/60 text-sm">{jobHighlights.totalValueDetail}</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-[#0a0a12] p-5 rounded-lg border border-white/5"
            >
              <div className="text-3xl md:text-4xl font-bold text-cyan-400 mb-2">{jobHighlights.savingRate}</div>
              <p className="text-white mb-1">{jobHighlights.savingRateDesc}</p>
              <p className="text-white/60 text-sm">{jobHighlights.savingRateDetail}</p>
            </motion.div>
          </div>
          
          <Separator className="my-6 bg-white/10" />
          
          <div className="flex flex-wrap justify-center gap-2">
            {jobHighlights.certifications.map((cert, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + index * 0.05 }}
              >
                <Badge 
                  variant="outline" 
                  className="px-3 py-1.5 text-sm bg-cyan-500/10 text-cyan-300 border-cyan-500/30 hover:bg-cyan-500/20 transition-colors"
                >
                  {cert}
                </Badge>
              </motion.div>
            ))}
          </div>
        </div>

        {/* 专业服务卡片 */}
        <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[{
            icon: FileText,
            title: "清单智能审核",
            description: "自动识别漏项/重复项，误差率<0.5%",
            action: "了解更多"
          },
          {
            icon: Calculator,
            title: "快速成本测算",
            description: "基于历史数据的智能成本估算",
            action: "立即体验"
          },
          {
            icon: ScanLine,
            title: "合同条款审查",
            description: "识别风险条款，保障权益",
            action: "提交审查"
          },
          {
            icon: Search,
            title: "政策法规查询",
            description: "最新定额标准与地方政策",
            action: "查询政策"
          }].map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="bg-[#111118] rounded-xl p-6 border border-white/10 hover:border-cyan-500/30 transition-all"
            >
              <div className="w-12 h-12 rounded-lg bg-cyan-500/10 flex items-center justify-center mb-4">
                <service.icon className="w-6 h-6 text-cyan-400" />
              </div>
              <h4 className="text-lg font-semibold text-white mb-2">{service.title}</h4>
              <p className="text-white/60 mb-4 text-sm">{service.description}</p>
              <Button 
                variant="link" 
                className="text-cyan-400 hover:text-cyan-300 p-0 h-auto font-normal"
              >
                {service.action} <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
// ... existing code ...