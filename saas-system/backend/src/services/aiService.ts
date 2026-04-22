import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const KIMI_API_URL = process.env.KIMI_API_URL || 'https://api.moonshot.cn/v1';
const KIMI_API_KEY = process.env.KIMI_API_KEY || '';

interface AIRequestOptions {
  userId: string;
  type: 'CONTRACT_REVIEW' | 'BOQ_REVIEW' | 'SETTLEMENT_REVIEW' | 'CHAT';
  content: string;
  context?: any;
}

interface AIResponse {
  success: boolean;
  data?: any;
  error?: string;
  tokensUsed?: number;
}

// 合同审核Prompt
const CONTRACT_REVIEW_PROMPT = `你是一位资深的工程造价合同审核专家。请对以下合同内容进行专业审核，重点关注：

1. 付款条款：付款节点是否清晰，比例是否合理
2. 违约责任：违约金计算方式，上限是否合理
3. 变更条款：变更流程、计价方式是否明确
4. 风险条款：对己方不利的条款
5. 争议解决：仲裁/诉讼条款

请以JSON格式返回审核结果：
{
  "riskScore": 0-100,
  "riskLevel": "LOW|MEDIUM|HIGH|CRITICAL",
  "issues": [
    {"type": "payment|penalty|change|risk|other", "severity": "low|medium|high", "description": "", "suggestion": ""}
  ],
  "summary": ""
}`;

// 工程量清单审核Prompt
const BOQ_REVIEW_PROMPT = `你是一位资深的工程造价清单审核专家。请对以下工程量清单进行审核，重点关注：

1. 清单漏项：是否有遗漏的工程项目
2. 重复项：同一项目是否重复列项
3. 工程量偏差：工程量是否与图纸相符
4. 单位错误：计量单位是否正确
5. 特征描述：项目特征描述是否完整

请以JSON格式返回审核结果：
{
  "duplicateItems": [{"itemNo": "", "name": "", "reason": ""}],
  "missingItems": [{"name": "", "suggestedQuantity": "", "unit": ""}],
  "quantityIssues": [{"itemNo": "", "name": "", "reported": "", "suggested": "", "unit": ""}],
  "summary": ""
}`;

// 结算审核Prompt
const SETTLEMENT_REVIEW_PROMPT = `你是一位资深的工程造价结算审核专家。请对以下结算书进行审核，重点关注：

1. 超量项目：工程量是否超合同范围
2. 重复计量：同一项目是否重复计算
3. 单价问题：单价是否与合同一致
4. 变更签证：变更是否有依据
5. 材料调差：调差计算是否正确

请以JSON格式返回审核结果：
{
  "overchargeItems": [{"itemNo": "", "name": "", "submitted": "", "approved": "", "reduction": ""}],
  "duplicateItems": [{"itemNo": "", "name": "", "reason": ""}],
  "unitPriceIssues": [{"itemNo": "", "name": "", "contractPrice": "", "submittedPrice": ""}],
  "reductionAmount": 0,
  "reductionRate": 0,
  "summary": ""
}`;

export class AIService {
  static async reviewContract(contractContent: string, options: AIRequestOptions): Promise<AIResponse> {
    try {
      // 记录AI请求
      const aiRequest = await prisma.aIRequest.create({
        data: {
          userId: options.userId,
          type: 'CONTRACT_REVIEW',
          requestData: { content: contractContent.substring(0, 1000) },
          status: 'PROCESSING'
        }
      });

      const response = await axios.post(
        `${KIMI_API_URL}/chat/completions`,
        {
          model: 'moonshot-v1-32k',
          messages: [
            { role: 'system', content: CONTRACT_REVIEW_PROMPT },
            { role: 'user', content: `请审核以下合同内容：\n\n${contractContent}` }
          ],
          temperature: 0.3,
          response_format: { type: 'json_object' }
        },
        {
          headers: {
            'Authorization': `Bearer ${KIMI_API_KEY}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );

      const result = response.data.choices[0]?.message?.content;
      const parsedResult = JSON.parse(result);

      // 更新AI请求记录
      await prisma.aIRequest.update({
        where: { id: aiRequest.id },
        data: {
          responseData: parsedResult,
          tokensUsed: response.data.usage?.total_tokens || 0,
          status: 'COMPLETED'
        }
      });

      return {
        success: true,
        data: parsedResult,
        tokensUsed: response.data.usage?.total_tokens
      };
    } catch (error: any) {
      console.error('AI Contract Review Error:', error);
      return {
        success: false,
        error: error.message || 'AI审核失败'
      };
    }
  }

  static async reviewBOQ(boqContent: string, options: AIRequestOptions): Promise<AIResponse> {
    try {
      const aiRequest = await prisma.aIRequest.create({
        data: {
          userId: options.userId,
          type: 'BOQ_REVIEW',
          requestData: { content: boqContent.substring(0, 1000) },
          status: 'PROCESSING'
        }
      });

      const response = await axios.post(
        `${KIMI_API_URL}/chat/completions`,
        {
          model: 'moonshot-v1-32k',
          messages: [
            { role: 'system', content: BOQ_REVIEW_PROMPT },
            { role: 'user', content: `请审核以下工程量清单：\n\n${boqContent}` }
          ],
          temperature: 0.3,
          response_format: { type: 'json_object' }
        },
        {
          headers: {
            'Authorization': `Bearer ${KIMI_API_KEY}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );

      const result = response.data.choices[0]?.message?.content;
      const parsedResult = JSON.parse(result);

      await prisma.aIRequest.update({
        where: { id: aiRequest.id },
        data: {
          responseData: parsedResult,
          tokensUsed: response.data.usage?.total_tokens || 0,
          status: 'COMPLETED'
        }
      });

      return {
        success: true,
        data: parsedResult,
        tokensUsed: response.data.usage?.total_tokens
      };
    } catch (error: any) {
      console.error('AI BOQ Review Error:', error);
      return {
        success: false,
        error: error.message || 'AI审核失败'
      };
    }
  }

  static async reviewSettlement(settlementContent: string, options: AIRequestOptions): Promise<AIResponse> {
    try {
      const aiRequest = await prisma.aIRequest.create({
        data: {
          userId: options.userId,
          type: 'SETTLEMENT_REVIEW',
          requestData: { content: settlementContent.substring(0, 1000) },
          status: 'PROCESSING'
        }
      });

      const response = await axios.post(
        `${KIMI_API_URL}/chat/completions`,
        {
          model: 'moonshot-v1-32k',
          messages: [
            { role: 'system', content: SETTLEMENT_REVIEW_PROMPT },
            { role: 'user', content: `请审核以下结算书：\n\n${settlementContent}` }
          ],
          temperature: 0.3,
          response_format: { type: 'json_object' }
        },
        {
          headers: {
            'Authorization': `Bearer ${KIMI_API_KEY}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );

      const result = response.data.choices[0]?.message?.content;
      const parsedResult = JSON.parse(result);

      await prisma.aIRequest.update({
        where: { id: aiRequest.id },
        data: {
          responseData: parsedResult,
          tokensUsed: response.data.usage?.total_tokens || 0,
          status: 'COMPLETED'
        }
      });

      return {
        success: true,
        data: parsedResult,
        tokensUsed: response.data.usage?.total_tokens
      };
    } catch (error: any) {
      console.error('AI Settlement Review Error:', error);
      return {
        success: false,
        error: error.message || 'AI审核失败'
      };
    }
  }

  static async chat(message: string, history: any[] = [], options: AIRequestOptions): Promise<AIResponse> {
    try {
      const messages = [
        { 
          role: 'system', 
          content: '你是一位资深的工程造价专家，擅长成本管控、合同审核、工程量计算、结算审核等工作。请用专业、简洁的语言回答用户问题。' 
        },
        ...history,
        { role: 'user', content: message }
      ];

      const response = await axios.post(
        `${KIMI_API_URL}/chat/completions`,
        {
          model: 'moonshot-v1-32k',
          messages,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${KIMI_API_KEY}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );

      return {
        success: true,
        data: response.data.choices[0]?.message?.content,
        tokensUsed: response.data.usage?.total_tokens
      };
    } catch (error: any) {
      console.error('AI Chat Error:', error);
      return {
        success: false,
        error: error.message || 'AI对话失败'
      };
    }
  }
}
