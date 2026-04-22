import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  Send, 
  User, 
  FileText,
  TrendingUp,
  CheckCircle,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';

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

const initialMessages: Message[] = [
  {
    id: 1,
    type: 'ai',
    content: '您好！我是您的AI商务助手。我可以帮您：\n• 分析项目成本风险\n• 审核合同条款\n• 生成成本报告\n• 评估供应商信用\n\n请问有什么可以帮您的？',
    timestamp: new Date(),
  },
];

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = generateAIResponse(inputValue);
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const generateAIResponse = (userInput: string): Message => {
    const lowerInput = userInput.toLowerCase();
    
    if (lowerInput.includes('成本') || lowerInput.includes('分析')) {
      return {
        id: Date.now(),
        type: 'ai',
        content: '已分析当前成本状况：\n\n📊 **本月成本数据**\n• 实际支出：¥3,200万\n• 预算执行率：89%\n• 较上月：+8%\n\n⚠️ **风险预警**\n• 高新区道路改造项目材料成本上涨15%\n• 建议：锁定钢材价格，提前采购\n\n💡 **优化建议**\n• 项目A可通过批量采购节约约¥80万\n• 项目B建议更换供应商以降低成本',
        timestamp: new Date(),
        actions: [
          { label: '查看详细报告', action: 'report' },
          { label: '导出数据', action: 'export' },
        ],
      };
    }
    
    if (lowerInput.includes('合同')) {
      return {
        id: Date.now(),
        type: 'ai',
        content: '正在分析待审核合同...\n\n📄 **合同审核结果**\n\n**HT-2024-002 材料采购合同**\n✅ 付款条款清晰\n✅ 违约责任明确\n⚠️ 建议增加：变更条款\n⚠️ 建议增加：不可抗力条款\n\n**风险评分：78分（中风险）**\n\n建议补充上述条款后通过审核。',
        timestamp: new Date(),
        actions: [
          { label: '查看合同详情', action: 'contract' },
          { label: '一键修改', action: 'edit' },
        ],
      };
    }
    
    if (lowerInput.includes('报告')) {
      return {
        id: Date.now(),
        type: 'ai',
        content: '正在生成月度成本分析报告...\n\n📈 **2024年11月成本分析报告**\n\n**总体情况**\n• 预算金额：¥3,800万\n• 实际支出：¥3,500万\n• 成本节约：¥300万（7.9%）\n\n**重点项目**\n• 项目A：节约¥85万 ✅\n• 项目B：超支¥120万 ⚠️\n• 项目C：节约¥45万 ✅\n\n**成本构成**\n• 材料费：45%\n• 人工费：35%\n• 机械费：12%\n• 管理费：8%\n\n✅ 报告已生成，可点击下载',
        timestamp: new Date(),
        actions: [
          { label: '下载PDF', action: 'download' },
          { label: '查看图表', action: 'chart' },
        ],
      };
    }

    return {
      id: Date.now(),
      type: 'ai',
      content: '我理解您的需求。为了更好地帮助您，请告诉我：\n\n1. 您想分析哪个项目的成本？\n2. 还是需要审核某份合同？\n3. 或者是生成成本报告？\n\n您也可以直接输入项目名称或合同编号。',
      timestamp: new Date(),
    };
  };

  const handleQuickAction = (action: string) => {
    setInputValue(action);
    handleSend();
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">AI商务助手</h1>
          <p className="text-white/50 text-sm mt-1">智能分析 · 决策辅助</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 rounded-full">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-green-400 text-sm">AI在线</span>
        </div>
      </div>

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
              <div className={`flex gap-3 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse' : ''}`}>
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
                    <pre className="whitespace-pre-wrap font-sans text-sm">{message.content}</pre>
                  </div>

                  {/* Actions */}
                  {message.actions && message.actions.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {message.actions.map((action, idx) => (
                        <button
                          key={idx}
                          className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-cyan-400 text-sm transition-colors"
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
                  <span className="text-white/60 text-sm">AI思考中...</span>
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
                  className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-white/70 hover:text-white text-sm whitespace-nowrap transition-colors"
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
                placeholder="输入您的问题，例如：分析项目成本、检查合同风险..."
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
            <Button
              onClick={handleSend}
              disabled={!inputValue.trim() || isTyping}
              className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-3 rounded-xl disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
