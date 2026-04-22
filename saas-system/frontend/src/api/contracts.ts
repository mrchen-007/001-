import { apiClient, type ApiResponse } from './client';

export interface Contract {
  id: string;
  name: string;
  code: string;
  type: 'CONSTRUCTION' | 'PROCUREMENT' | 'LABOR' | 'DESIGN' | 'SUPERVISION' | 'OTHER';
  party: string;
  amount: number;
  signDate: string;
  status: 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'SIGNED';
  fileUrl?: string;
  fileName?: string;
  project?: {
    id: string;
    name: string;
    code: string;
  };
  reviews?: ContractReview[];
  createdAt: string;
}

export interface ContractReview {
  id: string;
  riskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  issues: Array<{
    type: string;
    severity: string;
    description: string;
    suggestion: string;
  }>;
  suggestions?: string[];
  summary: string;
  status: string;
  createdAt: string;
}

export interface CreateContractData {
  name: string;
  code: string;
  projectId: string;
  type: string;
  party: string;
  amount: number;
  signDate: string;
  fileUrl?: string;
  fileName?: string;
}

export const contractsApi = {
  getContracts: async (params?: { projectId?: string; status?: string; search?: string }): Promise<ApiResponse<Contract[]>> => {
    const response = await apiClient.get('/contracts', { params });
    return response.data;
  },

  getContract: async (id: string): Promise<ApiResponse<Contract>> => {
    const response = await apiClient.get(`/contracts/${id}`);
    return response.data;
  },

  createContract: async (data: CreateContractData): Promise<ApiResponse<Contract>> => {
    const response = await apiClient.post('/contracts', data);
    return response.data;
  },

  updateContract: async (id: string, data: Partial<CreateContractData>): Promise<ApiResponse<Contract>> => {
    const response = await apiClient.put(`/contracts/${id}`, data);
    return response.data;
  },

  deleteContract: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/contracts/${id}`);
    return response.data;
  },

  reviewContract: async (id: string, contractContent: string): Promise<ApiResponse<{ review: ContractReview; aiResult: any; tokensUsed: number }>> => {
    const response = await apiClient.post(`/contracts/${id}/review`, { contractContent });
    return response.data;
  },

  approveContract: async (id: string, action: 'APPROVE' | 'REJECT', comment?: string): Promise<ApiResponse<Contract>> => {
    const response = await apiClient.post(`/contracts/${id}/approve`, { action, comment });
    return response.data;
  }
};
