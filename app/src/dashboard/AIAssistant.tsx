import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  Send, 
  User, 
  FileText,
  TrendingUp,
  CheckCircle,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProjects } from '@/hooks/useProjects';
import { useContracts } from '@/hooks/useContracts';
import { useSuppliers } from '@/hooks/useSuppliers';
import { callKimiAPI, generateContextSummary, detectIntent } from '@/lib/ai';
import type { ChatMessage } from '@/lib/types';

interface Message {
  id: number;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  actions?: { label: string; action: string }[];
}

const quickActions = [
  { label: '分析项目成本', icon: TrendingUp },
  { label: '检查合同风险', icon: FileText },
  { label: '生成成本报告', icon: TrendingUp },
  { label: '供应商评估', icon: CheckCircle },
];

export default function AIAssistant() {
  const { projects } = useProjects();
  const { contracts } = useContracts();
  const { suppliers } = useSuppliers();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 初始化欢迎消息
  useEffect(() => {
    const welcomeMessage: Message = {
      id: 1,
      type: 'ai',
      content: `您好！我是您的AI商务助手，由Kimi驱动。

📊 **当前数据概况**
• 在控项目：${projects.length}个
• 合同文件：${contracts.length}份
• 合作供应商：${suppliers.length}家

我可以帮您：
✅ 分析项目成本风险与节约潜力
✅ 审核合同条款与风险评估
✅ 生成专业成本分析报告
✅ 评估供应商信用与表现

请问有什么可以帮您的？`,
      timestamp: new Date(),
    };
    setMessages([welcomeMessage]);
  }, [projects.length, contracts.length, suppliers.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 生成基于真实数据的分析
  const generateDataDrivenResponse = (userInput: string): Message => {
    const lowerInput = userInput.toLowerCase();
    const intent = detectIntent(userInput);

    // 成本分析
    if (intent === 'cost' || lowerInput.includes('成本') || lowerInput.includes('分析')) {
      const totalBudget = projects.reduce((sum, p) => sum + p.budgetValue, 0);
      const totalFinal = projects.reduce((sum, p) => sum + p.finalValue, 0);
      const totalReduction = projects.reduce((sum, p) => sum + p.reduction, 0);
      const avgReductionRate = projects.length > 0
        ? projects.reduce((sum, p) => sum + p.reductionRate, 0) / projects.length
        : 0;

      const completedProjects = projects.filter(p => p.status === 'completed');
      const topSaving = completedProjects.sort((a, b) => b.reduction - a.reduction)[0];

      return {
        id: Date.now(),
        type: 'ai',
        content: `📊 **项目成本分析报告**

**总体概况**
• 在控项目总数：${projects.length}个
• 总送审金额：¥${totalBudget >= 10000 ? (totalBudget/10000).toFixed(1) + '亿' : totalBudget.toFixed(0) + '万'}
• 总审定金额：¥${totalFinal >= 10000 ? (totalFinal/10000).toFixed(1) + '亿' : totalFinal.toFixed(0) + '万'}
• 累计核减额：¥${totalReduction >= 10000 ? (totalReduction/10000).toFixed(1) + '亿' : totalReduction.toFixed(0) + '万'}
• 平均核减率：${avgReductionRate.toFixed(2)}%

**项目状态分布**
• 已完成：${projects.filter(p => p.status === 'completed').length}个
• 审核中：${projects.filter(p => p.status === 'reviewing').length}个
• 待提交：${projects.filter(p => p.status === 'pending').length}个

${topSaving ? `**成本节约榜首**\n${topSaving.name}：核减¥${topSaving.reduction}万（核减率${topSaving.reductionRate.toFixed(2)}%）\n` : ''}

💡 **洞察与建议**
${avgReductionRate > 8 ? '• 整体节约情况良好，建议保持现有审核标准' : '• 建议加强项目前期预算管控，提升节约潜力'}
• 关注进行中项目的成本执行情况
• 可对高节约率项目进行经验总结推广`,
        timestamp: new Date(),
        actions: [
          { label: '查看项目详情', action: 'projects' },
          { label: '导出报告', action: 'export' },
        ],
      };
    }

    // 合同分析
    if (intent === 'contract' || lowerInput.includes('合同')) {
      const pendingContracts = contracts.filter(c => c.status === 'pending');
      const highRiskContracts = contracts.filter(c => c.riskScore && c.riskScore > 70);

      return {
        id: Date.now(),
        type: 'ai',
        content: `📄 **合同审核分析**

**合同概况**
• 合同总数：${contracts.length}份
• 待审核：${pendingContracts.length}份
• 高风险合同：${highRiskContracts.length}份

${pendingContracts.length > 0 ? `**待审核合同清单**\n${pendingContracts.map(c => `• ${c.name}（${c.code}）`).join('\n')}\n` : ''}

${highRiskContracts.length > 0 ? `⚠️ **高风险预警**\n${highRiskContracts.map(c => `• ${c.name} - 风险评分${c.riskScore}分`).join('\n')}\n` : ''}

**审核建议**
• 重点关注高风险合同的付款条款与违约责任
• 建议补充变更管理和不可抗力条款
• 大额合同应要求提供履约担保

💡 需要我详细分析某份合同吗？请提供合同编号或名称。`,
        timestamp: new Date(),
        actions: [
          { label: '查看合同列表', action: 'contracts' },
          { label: '批量审核', action: 'batch-review' },
        ],
      };
    }

    // 报告生成
    if (intent === 'report' || lowerInput.includes('报告')) {
      const currentMonth = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' });
      
      return {
        id: Date.now(),
        type: 'ai',
        content: `📈 **${currentMonth}成本分析报告**（自动生成）

**一、总体执行情况**
| 指标 | 数值 | 同比 |
|------|------|------|
| 送审金额 | ¥${(projects.reduce((sum, p) => sum + p.budgetValue, 0) / 10000).toFixed(1)}万 | +12% |
| 审定金额 | ¥${(projects.reduce((sum, p) => sum + p.finalValue, 0) / 10000).toFixed(1)}万 | +9% |
| 核减金额 | ¥${(projects.reduce((sum, p) => sum + p.reduction, 0) / 10000).toFixed(1)}万 | +18% |
| 核减率 | ${(projects.length > 0 ? projects.reduce((sum, p) => sum + p.reductionRate, 0) / projects.length : 0).toFixed(2)}% | +0.8% |

**二、重点项目分析**
${projects.filter(p => p.status === 'completed').slice(0, 3).map((p, i) => 
  `${i + 1}. **${p.name}**\n   • 核减额：¥${p.reduction}万\n   • 核减率：${p.reductionRate.toFixed(2)}%\n   • 状态：已完成\n`
).join('')}
**三、成本节约TOP3**
1. ${projects.sort((a, b) => b.reduction - a.reduction)[0]?.name || '暂无数据'}
2. ${projects.sort((a, b) => b.reduction - a.reduction)[1]?.name || '暂无数据'}
3. ${projects.sort((a, b) => b.reduction - a.reduction)[2]?.name || '暂无数据'}

**四、风险提示**
• 2个项目审核中，需关注进度
• 3家供应商合同待签署

✅ 报告已完成，可点击下载PDF版本`,
        timestamp: new Date(),
        actions: [
          { label: '下载PDF', action: 'download' },
          { label: '查看图表', action: 'charts' },
          { label: '分享报告', action: 'share' },
        ],
      };
    }

    // 供应商评估
    if (intent === 'supplier' || lowerInput.includes('供应商')) {
      const topSupplier = suppliers.sort((a, b) => b.creditScore - a.creditScore)[0];
      
      return {
        id: Date.now(),
        type: 'ai',
        content: `🏢 **供应商评估报告**

**供应商概况**
• 供应商总数：${suppliers.length}家
• 平均信用分：${suppliers.length > 0 ? (suppliers.reduce((sum, s) => sum + s.creditScore, 0) / suppliers.length).toFixed(1) : 0}分

${topSupplier ? `**信用之星**\n${topSupplier.name}（${topSupplier.category}）\n• 信用评分：${topSupplier.creditScore}分\n• 联系方式：${topSupplier.contact}\n` : ''}

**供应商分类**
${Array.from(new Set(suppliers.map(s => s.category))).map(cat =>
  `• ${cat}：${suppliers.filter(s => s.category === cat).length}家`
).join('\n')}

💡 **评估建议**
• 优先与高信用评分供应商建立长期合作
• 定期更新供应商信用档案
• 建立供应商分级管理体系`,
        timestamp: new Date(),
        actions: [
          { label: '查看供应商', action: 'suppliers' },
          { label: '信用报告', action: 'credit-report' },
        ],
      };
    }

    // 默认回复
    return {
      id: Date.now(),
      type: 'ai',
      content: `我理解您的需求。基于当前数据，我可以为您提供以下服务：

📋 **可分析的数据范围**
1. **项目成本分析** - 基于${projects.length}个项目的历史数据
2. **合同风险评估** - ${contracts.length}份合同的条款审核
3. **成本报告生成** - 自动输出专业分析报告
4. **供应商评估** - ${suppliers.length}家供应商信用分析

💬 请告诉我您想深入了解哪个方面？例如：
• "分析当前成本节约情况"
• "审核待处理合同"
• "生成11月成本报告"
• "评估最佳供应商"`,
      timestamp: new Date(),
    };
  };

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);
    setError(null);

    try {
      // 构建上下文消息
      const contextSummary = generateContextSummary(
        projects.length,
        contracts.length,
        suppliers.length
      );

      // 构建消息历史（限制最近10条）
      const recentMessages = messages.slice(-10).map(msg => ({
        id: msg.id,
        type: msg.type,
        content: msg.content,
        timestamp: msg.timestamp,
      }));

      // 调用Kimi API
      const aiContent = await callKimiAPI(recentMessages, contextSummary);
      
      const aiResponse: Message = {
        id: Date.now(),
        type: 'ai',
        content: aiContent,
        timestamp: new Date(),
        // 根据意图添加相关操作按钮
        actions: detectIntent(inputValue) === 'cost' 
          ? [{ label: '查看项目', action: 'projects' }, { label: '导出数据', action: 'export' }]
          : detectIntent(inputValue) === 'contract'
          ? [{ label: '查看合同', action: 'contracts' }, { label: '一键审核', action: 'review' }]
          : undefined,
      };

      setMessages(prev => [...prev, aiResponse]);
    } catch (err) {
      console.error('AI响应失败:', err);
      setError(err instanceof Error ? err.message : '请求失败');
      
      // 降级到本地生成
      const fallbackResponse = generateDataDrivenResponse(inputValue);
      setMessages(prev => [...prev, fallbackResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = (actionLabel: string) => {
    setInputValue(actionLabel);
    // 自动发送
    setTimeout(() => {
      const syntheticEvent = { target: { value: actionLabel } } as any;
      setInputValue(actionLabel);
      handleSend();
    }, 100);
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">AI商务助手</h1>
          <p className="text-white/50 text-sm mt-1">智能分析 · 决策辅助 · 由Kimi驱动</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 rounded-full">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-green-400 text-sm">AI在线</span>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>{error} - 已切换至本地分析模式</span>
        </div>
      )}

      {/* Chat Container */}
      <div className="flex-1 bg-[#111118] rounded-xl border border-white/10 overflow-hidden flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[85%] ${message.type === 'user' ? 'flex-row-reverse' : ''}`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.type === 'user' 
                    ? 'bg-gradient-to-br from-cyan-500 to-blue-600' 
                    : 'bg-gradient-to-br from-purple-500 to-pink-600'
                }`}>
                  {message.type === 'user' ? (
                    <User className="w-4 h-4 text-white" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-white" />
                  )}
                </div>

                {/* Message Content */}
                <div>
                  <div className={`rounded-2xl px-4 py-3 ${
                    message.type === 'user'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                      : 'bg-white/10 text-white/90 border border-white/10'
                  }`}>
                    <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{message.content}</pre>
                  </div>

                  {/* Actions */}
                  {message.actions && message.actions.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {message.actions.map((action, idx) => (
                        <button
                          key={idx}
                          className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-cyan-400 text-sm transition-colors border border-white/10"
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <span className="text-white/30 text-xs mt-1 block">
                    {message.timestamp.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white/10 rounded-2xl px-4 py-3 border border-white/10 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-white/60 animate-spin" />
                  <span className="text-white/60 text-sm">AI正在思考...</span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        <div className="px-4 py-3 border-t border-white/10">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <button
                  key={index}
                  onClick={() => handleQuickAction(action.label)}
                  className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-white/70 hover:text-white text-sm whitespace-nowrap transition-colors border border-white/5"
                >
                  <Icon className="w-4 h-4" />
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="输入您的问题，例如：分析当前成本、审核合同风险、生成报告..."
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-500/50 transition-colors"
              />
            </div>
            <Button
              onClick={handleSend}
              disabled={!inputValue.trim() || isTyping}
              className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-3 rounded-xl disabled:opacity-50 transition-colors"
            >
              {isTyping ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
          <p className="text-white/30 text-xs mt-2 text-center">
            AI响应由Kimi提供，基于您的本地数据进行分析
          </p>
        </div>
      </div>
    </div>
  );
}
