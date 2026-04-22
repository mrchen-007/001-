import { apiClient, type ApiResponse } from './client';

export interface Subscription {
  id: string;
  plan: 'FREE' | 'PROFESSIONAL' | 'ENTERPRISE';
  price: number;
  billingCycle: 'MONTHLY' | 'YEARLY';
  projectLimit: number;
  aiRequestLimit: number;
  startDate: string;
  endDate?: string;
  status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'SUSPENDED';
}

export interface SubscriptionUsage {
  subscription: Subscription | null;
  usage: {
    projects: number;
    aiRequests: number;
  };
  limits: {
    name: string;
    price: number;
    projectLimit: number;
    aiRequestLimit: number;
    features: string[];
  };
}

export interface Plan {
  name: string;
  price: number;
  priceMonthly?: number;
  priceYearly?: number;
  projectLimit: number;
  aiRequestLimit: number;
  features: string[];
}

export const subscriptionsApi = {
  getPlans: async (): Promise<ApiResponse<Record<string, Plan>>> => {
    const response = await apiClient.get('/subscriptions/plans');
    return response.data;
  },

  getCurrentSubscription: async (): Promise<ApiResponse<SubscriptionUsage>> => {
    const response = await apiClient.get('/subscriptions/current');
    return response.data;
  },

  subscribe: async (plan: string, billingCycle: 'MONTHLY' | 'YEARLY' = 'MONTHLY'): Promise<ApiResponse<Subscription>> => {
    const response = await apiClient.post('/subscriptions/subscribe', { plan, billingCycle });
    return response.data;
  },

  cancel: async (): Promise<ApiResponse<void>> => {
    const response = await apiClient.post('/subscriptions/cancel');
    return response.data;
  },

  getUsage: async (): Promise<ApiResponse<{ projects: number; aiRequests: number; aiTokens: number }>> => {
    const response = await apiClient.get('/subscriptions/usage');
    return response.data;
  }
};
