import { apiClient, type ApiResponse } from './client';

export interface Project {
  id: string;
  name: string;
  code: string;
  description?: string;
  budget: number;
  actualCost: number;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';
  progress: number;
  startDate: string;
  endDate?: string;
  location?: string;
  organization?: {
    id: string;
    name: string;
  };
  members?: ProjectMember[];
  _count?: {
    contracts: number;
    boqs: number;
    settlements: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMember {
  id: string;
  userId: string;
  role: 'MANAGER' | 'MEMBER' | 'VIEWER';
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
}

export interface CreateProjectData {
  name: string;
  code: string;
  description?: string;
  budget?: number;
  startDate: string;
  endDate?: string;
  organizationId?: string;
  location?: string;
}

export const projectsApi = {
  getProjects: async (params?: { status?: string; search?: string }): Promise<ApiResponse<Project[]>> => {
    const response = await apiClient.get('/projects', { params });
    return response.data;
  },

  getProject: async (id: string): Promise<ApiResponse<Project>> => {
    const response = await apiClient.get(`/projects/${id}`);
    return response.data;
  },

  createProject: async (data: CreateProjectData): Promise<ApiResponse<Project>> => {
    const response = await apiClient.post('/projects', data);
    return response.data;
  },

  updateProject: async (id: string, data: Partial<CreateProjectData>): Promise<ApiResponse<Project>> => {
    const response = await apiClient.put(`/projects/${id}`, data);
    return response.data;
  },

  deleteProject: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/projects/${id}`);
    return response.data;
  },

  addMember: async (projectId: string, userId: string, role: string): Promise<ApiResponse<ProjectMember>> => {
    const response = await apiClient.post(`/projects/${projectId}/members`, { userId, role });
    return response.data;
  },

  removeMember: async (projectId: string, userId: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/projects/${projectId}/members/${userId}`);
    return response.data;
  }
};
