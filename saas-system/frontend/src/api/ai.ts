import { apiClient, type ApiResponse } from './client';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIReviewResult {
  riskScore?: number;
  riskLevel?: string;
  issues?: Array<{
    type: string;
    severity: string;
    description: string;
    suggestion?: string;
  }>;
  duplicateItems?: Array<{
    itemNo: string;
    name: string;
    reason: string;
  }>;
  missingItems?: Array<{
    name: string;
    suggestedQuantity: string;
    unit: string;
  }>;
  overchargeItems?: Array<{
    itemNo: string;
    name: string;
    submitted: string;
    approved: string;
    reduction: string;
  }>;
  reductionAmount?: number;
  reductionRate?: number;
  summary: string;
}

export interface AIUsage {
  byType: Array<{
    type: string;
    _count: { id: number };
    _sum: { tokensUsed: number };
  }>;
  total: {
    requests: number;
    tokens: number;
  };
}

export const aiApi = {
  chat: async (message: string, history: ChatMessage[] = []): Promise<ApiResponse<{ message: string; tokensUsed: number }>> => {
    const response = await apiClient.post('/ai/chat', { message, history });
    return response.data;
  },

  reviewBOQ: async (content: string, boqId?: string): Promise<ApiResponse<AIReviewResult & { tokensUsed: number }>> => {
    const response = await apiClient.post('/ai/review-boq', { content, boqId });
    return response.data;
  },

  reviewSettlement: async (content: string, settlementId?: string): Promise<ApiResponse<AIReviewResult & { tokensUsed: number }>> => {
    const response = await apiClient.post('/ai/review-settlement', { content, settlementId });
    return response.data;
  },

  getUsage: async (): Promise<ApiResponse<AIUsage>> => {
    const response = await apiClient.get('/ai/usage');
    return response.data;
  }
};
