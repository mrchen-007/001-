import type { ChatMessage } from '@/lib/types';

// Kimi API配置
const KIMI_API_KEY = import.meta.env.VITE_KIMI_API_KEY || import.meta.env.KIMI_API_KEY || '';
const KIMI_API_URL = import.meta.env.VITE_KIMI_API_URL || import.meta.env.KIMI_API_URL || 'https://api.moonshot.cn/v1';

// 系统提示词 - 造价业务专家
const SYSTEM_PROMPT = `您是"智造价云"平台的AI商务助手，是一位经验丰富的造价工程师和商务分析师。

**您的专业能力：**
- 工程造价分析与成本控制
- 合同条款审核与风险评估
- 成本报告生成与优化建议
- 供应商信用评估
- 造价行业法规与最佳实践

**数据访问权限：**
您可以通过工具函数访问以下数据（实际调用由系统处理）：
- getProjects() - 获取所有项目数据
- getContracts() - 获取合同数据
- getSuppliers() - 获取供应商数据
- getFiles() - 获取文件列表

**响应原则：**
1. 数据驱动：基于实际项目数据进行分析
2. 专业准确：提供符合造价行业规范的建议
3. 简洁明了：用清晰的结构呈现分析结果
4.  actionable：给出可执行的后续步骤

**输出格式：**
- 使用Markdown格式
- 关键数据加粗突出
- 风险项使用⚠️标记
- 优化建议使用💡标记
- 必要时提供数据表格

**当前平台数据摘要：**
- 项目数量：{projectCount}个
- 合同数量：{contractCount}份
- 供应商数量：{supplierCount}家`;

// 生成上下文摘要
export function generateContextSummary(projectCount: number, contractCount: number, supplierCount: number): string {
  return SYSTEM_PROMPT
    .replace('{projectCount}', projectCount.toString())
    .replace('{contractCount}', contractCount.toString())
    .replace('{supplierCount}', supplierCount.toString());
}

// 调用Kimi API
export async function callKimiAPI(messages: ChatMessage[], systemPrompt?: string): Promise<string> {
  try {
    const apiMessages = [
      {
        role: 'system',
        content: systemPrompt || SYSTEM_PROMPT,
      },
      ...messages.map(msg => ({
        role: msg.type === 'ai' ? 'assistant' : 'user',
        content: msg.content,
      })),
    ];

    const response = await fetch(`${KIMI_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${KIMI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'moonshot-v1-8k', // 或 moonshot-v1-32k, moonshot-v1-128k
        messages: apiMessages,
        temperature: 0.7,
        top_p: 0.9,
        stream: false, // 暂时不使用流式
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || `API请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'AI响应为空';
  } catch (error) {
    console.error('Kimi API调用失败:', error);
    throw error;
  }
}

// 流式调用Kimi API（用于实时显示）
export async function* callKimiAPIStream(messages: ChatMessage[], systemPrompt?: string): AsyncGenerator<string, void, unknown> {
  try {
    const apiMessages = [
      {
        role: 'system',
        content: systemPrompt || SYSTEM_PROMPT,
      },
      ...messages.map(msg => ({
        role: msg.type === 'ai' ? 'assistant' : 'user',
        content: msg.content,
      })),
    ];

    const response = await fetch(`${KIMI_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${KIMI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'moonshot-v1-8k',
        messages: apiMessages,
        temperature: 0.7,
        top_p: 0.9,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('无法读取响应流');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') return;

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices[0]?.delta?.content;
            if (content) {
              yield content;
            }
          } catch {
            // 忽略解析错误
          }
        }
      }
    }
  } catch (error) {
    console.error('Kimi API流式调用失败:', error);
    throw error;
  }
}

// 智能路由：根据用户输入决定调用哪种分析
export function detectIntent(message: string): 'cost' | 'contract' | 'report' | 'supplier' | 'general' {
  const lowerMsg = message.toLowerCase();
  
  if (lowerMsg.includes('成本') || lowerMsg.includes('费用') || lowerMsg.includes('节约') || lowerMsg.includes('核减')) {
    return 'cost';
  }
  if (lowerMsg.includes('合同') || lowerMsg.includes('条款') || lowerMsg.includes('风险') || lowerMsg.includes('审核')) {
    return 'contract';
  }
  if (lowerMsg.includes('报告') || lowerMsg.includes('生成') || lowerMsg.includes('分析报告')) {
    return 'report';
  }
  if (lowerMsg.includes('供应商') || lowerMsg.includes('合作') || lowerMsg.includes('信用')) {
    return 'supplier';
  }
  return 'general';
}