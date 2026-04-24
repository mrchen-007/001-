import { useState, useEffect, useCallback } from 'react';
import { storage } from '@/lib/storage';
import type { CostProject } from '@/lib/types';

export function useProjects() {
  const [projects, setProjects] = useState<CostProject[]>([]);
  const [loading, setLoading] = useState(true);

  // 加载项目数据
  useEffect(() => {
    const loadProjects = async () => {
      try {
        const data = await storage.getAllProjects();
        // 如果没有数据，初始化示例数据
        if (data.length === 0) {
          const sampleProjects: CostProject[] = [
            {
              id: 'P2024-001',
              name: '高新区道路改造工程',
              area: 125000,
              budgetValue: 8600,
              finalValue: 7800,
              reduction: 800,
              reductionRate: 9.30,
              status: 'completed',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            {
              id: 'P2024-002',
              name: '地铁3号线延伸段',
              area: 89000,
              budgetValue: 12000,
              finalValue: 11200,
              reduction: 800,
              reductionRate: 6.67,
              status: 'completed',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            {
              id: 'P2024-003',
              name: '商业综合体项目',
              area: 156000,
              budgetValue: 25000,
              finalValue: 23500,
              reduction: 1500,
              reductionRate: 6.00,
              status: 'reviewing',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            {
              id: 'P2024-004',
              name: '住宅小区建设项目',
              area: 98000,
              budgetValue: 6800,
              finalValue: 0, // 审核中
              reduction: 0,
              reductionRate: 0,
              status: 'pending',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ];
          for (const project of sampleProjects) {
            await storage.saveProject(project);
          }
          setProjects(sampleProjects);
        } else {
          setProjects(data);
        }
      } catch (error) {
        console.error('Failed to load projects:', error);
      } finally {
        setLoading(false);
      }
    };
    loadProjects();
  }, []);

  // 创建项目
  const createProject = useCallback(async (data: Omit<CostProject, 'id' | 'createdAt' | 'updatedAt' | 'reduction' | 'reductionRate'>) => {
    const id = `P${new Date().getFullYear()}${String(projects.length + 1).padStart(3, '0')}`;
    const now = new Date().toISOString();
    const project: CostProject = {
      ...data,
      id,
      reduction: data.budgetValue - data.finalValue,
      reductionRate: data.budgetValue > 0 
        ? ((data.budgetValue - data.finalValue) / data.budgetValue) * 100 
        : 0,
      createdAt: now,
      updatedAt: now,
    };
    await storage.saveProject(project);
    setProjects(prev => [...prev, project]);
    return project;
  }, [projects.length]);

  // 更新项目
  const updateProject = useCallback(async (id: string, data: Partial<CostProject>) => {
    const existing = projects.find(p => p.id === id);
    if (!existing) return;

    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    // 重新计算核减额和核减率
    if (data.budgetValue !== undefined || data.finalValue !== undefined) {
      updated.reduction = updated.budgetValue - updated.finalValue;
      updated.reductionRate = updated.budgetValue > 0
        ? ((updated.budgetValue - updated.finalValue) / updated.budgetValue) * 100
        : 0;
    }
    await storage.saveProject(updated);
    setProjects(prev => prev.map(p => p.id === id ? updated : p));
  }, [projects]);

  // 删除项目
  const deleteProject = useCallback(async (id: string) => {
    await storage.deleteProject(id);
    setProjects(prev => prev.filter(p => p.id !== id));
  }, []);

  // 获取统计数据
  const getStats = useCallback(() => {
    const totalProjects = projects.length;
    const totalBudget = projects.reduce((sum, p) => sum + p.budgetValue, 0);
    const totalFinal = projects.reduce((sum, p) => sum + p.finalValue, 0);
    const totalReduction = projects.reduce((sum, p) => sum + p.reduction, 0);
    const avgReductionRate = totalProjects > 0
      ? projects.reduce((sum, p) => sum + parseFloat(p.reductionRate.toString()), 0) / totalProjects
      : 0;
    
    return {
      totalProjects,
      totalBudget,
      totalFinal,
      totalReduction,
      avgReductionRate: parseFloat(avgReductionRate.toFixed(2)),
    };
  }, [projects]);

  return {
    projects,
    loading,
    createProject,
    updateProject,
    deleteProject,
    getStats,
  };
}