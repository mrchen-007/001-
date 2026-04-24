import { useState, useEffect, useCallback } from 'react';
import type {
  CostEstimate,
  ContractCost,
  PaymentNode,
  MonthlyProgress,
  DesignChange,
  Settlement,
  SettlementDocument,
  ProcessCost,
  ChangeOrder,
  ProgressPayment
} from '@/lib/types';

// 生成唯一ID
const generateId = (prefix: string) => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// ========== 模块一：前期成本测算管理 ==========

export function useCostEstimates() {
  const [estimates, setEstimates] = useState<CostEstimate[]>([]);
  const [loading, setLoading] = useState(true);

  // 初始化加载
  useEffect(() => {
    const load = () => {
      const data = localStorage.getItem('costEstimates');
      if (data) {
        setEstimates(JSON.parse(data));
      } else {
        // 示例数据
        const sample: CostEstimate[] = [];
        setEstimates(sample);
      }
      setLoading(false);
    };
    load();
  }, []);

  // 保存到localStorage
  const saveToStorage = useCallback((data: CostEstimate[]) => {
    localStorage.setItem('costEstimates', JSON.stringify(data));
  }, []);

  // 创建测算
  const createEstimate = useCallback((data: Omit<CostEstimate, 'id' | 'createdAt'>) => {
    const estimate: CostEstimate = {
      ...data,
      id: generateId('EST'),
      createdAt: new Date().toISOString(),
    };
    setEstimates(prev => {
      const updated = [...prev, estimate];
      saveToStorage(updated);
      return updated;
    });
    return estimate;
  }, [saveToStorage]);

  // 更新测算
  const updateEstimate = useCallback((id: string, data: Partial<CostEstimate>) => {
    setEstimates(prev => {
      const updated = prev.map(e => e.id === id ? { ...e, ...data } : e);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  // 删除测算
  const deleteEstimate = useCallback((id: string) => {
    setEstimates(prev => {
      const updated = prev.filter(e => e.id !== id);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  // 按项目查询
  const getByProject = useCallback((projectId: string) => {
    return estimates.filter(e => e.projectId === projectId);
  }, [estimates]);

  // 获取最新测算
  const getLatest = useCallback((projectId: string) => {
    return estimates
      .filter(e => e.projectId === projectId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
  }, [estimates]);

  return {
    estimates,
    loading,
    createEstimate,
    updateEstimate,
    deleteEstimate,
    getByProject,
    getLatest,
  };
}

// ========== 模块二：合同造价与价款管理 ==========

export function useContractCosts() {
  const [contractCosts, setContractCosts] = useState<ContractCost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = localStorage.getItem('contractCosts');
    if (data) {
      setContractCosts(JSON.parse(data));
    } else {
      const sample: ContractCost[] = [];
      setContractCosts(sample);
    }
    setLoading(false);
  }, []);

  const saveToStorage = useCallback((data: ContractCost[]) => {
    localStorage.setItem('contractCosts', JSON.stringify(data));
  }, []);

  const createContractCost = useCallback((data: Omit<ContractCost, 'id' | 'createdAt' | 'updatedAt'>) => {
    const contractCost: ContractCost = {
      ...data,
      id: generateId('CC'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setContractCosts(prev => {
      const updated = [...prev, contractCost];
      saveToStorage(updated);
      return updated;
    });
    return contractCost;
  }, [saveToStorage]);

  const updateContractCost = useCallback((id: string, data: Partial<ContractCost>) => {
    setContractCosts(prev => {
      const updated = prev.map(cc => 
        cc.id === id 
          ? { ...cc, ...data, updatedAt: new Date().toISOString() }
          : cc
      );
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const deleteContractCost = useCallback((id: string) => {
    setContractCosts(prev => {
      const updated = prev.filter(cc => cc.id !== id);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  // 付款节点管理
  const addPaymentNode = useCallback((contractCostId: string, node: Omit<PaymentNode, 'id' | 'contractCostId'>) => {
    setContractCosts(prev => {
      const updated = prev.map(cc => {
        if (cc.id === contractCostId) {
          const newNode: PaymentNode = {
            ...node,
            id: generateId('PN'),
            contractCostId,
          };
          return { ...cc, paymentNodes: [...cc.paymentNodes, newNode] };
        }
        return cc;
      });
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const updatePaymentNode = useCallback((contractCostId: string, nodeId: string, data: Partial<PaymentNode>) => {
    setContractCosts(prev => {
      const updated = prev.map(cc => {
        if (cc.id === contractCostId) {
          return {
            ...cc,
            paymentNodes: cc.paymentNodes.map(pn => 
              pn.id === nodeId ? { ...pn, ...data } : pn
            ),
          };
        }
        return cc;
      });
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const deletePaymentNode = useCallback((contractCostId: string, nodeId: string) => {
    setContractCosts(prev => {
      const updated = prev.map(cc => {
        if (cc.id === contractCostId) {
          return {
            ...cc,
            paymentNodes: cc.paymentNodes.filter(pn => pn.id !== nodeId),
          };
        }
        return cc;
      });
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const getByProject = useCallback((projectId: string) => {
    return contractCosts.filter(cc => cc.projectId === projectId);
  }, [contractCosts]);

  return {
    contractCosts,
    loading,
    createContractCost,
    updateContractCost,
    deleteContractCost,
    addPaymentNode,
    updatePaymentNode,
    deletePaymentNode,
    getByProject,
  };
}

// ========== 模块三：过程造价与成本管控 ==========

export function useProcessCosts() {
  const [processCosts, setProcessCosts] = useState<ProcessCost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = localStorage.getItem('processCosts');
    if (data) {
      setProcessCosts(JSON.parse(data));
    } else {
      const sample: ProcessCost[] = [];
      setProcessCosts(sample);
    }
    setLoading(false);
  }, []);

  const saveToStorage = useCallback((data: ProcessCost[]) => {
    localStorage.setItem('processCosts', JSON.stringify(data));
  }, []);

  const createProcessCost = useCallback((data: Omit<ProcessCost, 'id' | 'createdAt' | 'updatedAt'>) => {
    const processCost: ProcessCost = {
      ...data,
      id: generateId('PC'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setProcessCosts(prev => {
      const updated = [...prev, processCost];
      saveToStorage(updated);
      return updated;
    });
    return processCost;
  }, [saveToStorage]);

  const updateProcessCost = useCallback((id: string, data: Partial<ProcessCost>) => {
    setProcessCosts(prev => {
      const updated = prev.map(pc =>
        pc.id === id
          ? { ...pc, ...data, updatedAt: new Date().toISOString() }
          : pc
      );
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const deleteProcessCost = useCallback((id: string) => {
    setProcessCosts(prev => {
      const updated = prev.filter(pc => pc.id !== id);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  // 变更管理
  const addChangeOrder = useCallback((processCostId: string, change: Omit<ChangeOrder, 'id' | 'processCostId' | 'createdAt'>) => {
    setProcessCosts(prev => {
      const updated = prev.map(pc => {
        if (pc.id === processCostId) {
          const newChange: ChangeOrder = {
            ...change,
            id: generateId('CO'),
            processCostId,
            createdAt: new Date().toISOString(),
          };
          return { ...pc, changeOrders: [...pc.changeOrders, newChange] };
        }
        return pc;
      });
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const updateChangeOrder = useCallback((processCostId: string, changeId: string, data: Partial<ChangeOrder>) => {
    setProcessCosts(prev => {
      const updated = prev.map(pc => {
        if (pc.id === processCostId) {
          return {
            ...pc,
            changeOrders: pc.changeOrders.map((co: ChangeOrder) =>
              co.id === changeId ? { ...co, ...data } : co
            ),
          };
        }
        return pc;
      });
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const deleteChangeOrder = useCallback((processCostId: string, changeId: string) => {
    setProcessCosts(prev => {
      const updated = prev.map(pc => {
        if (pc.id === processCostId) {
          return {
            ...pc,
            changeOrders: pc.changeOrders.filter((co: ChangeOrder) => co.id !== changeId),
          };
        }
        return pc;
      });
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  // 进度款管理
  const addProgressPayment = useCallback((processCostId: string, payment: Omit<ProgressPayment, 'id' | 'processCostId' | 'createdAt'>) => {
    setProcessCosts(prev => {
      const updated = prev.map(pc => {
        if (pc.id === processCostId) {
          const newPayment: ProgressPayment = {
            ...payment,
            id: generateId('PP'),
            processCostId,
            createdAt: new Date().toISOString(),
          };
          return { ...pc, progressPayments: [...pc.progressPayments, newPayment] };
        }
        return pc;
      });
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const updateProgressPayment = useCallback((processCostId: string, paymentId: string, data: Partial<ProgressPayment>) => {
    setProcessCosts(prev => {
      const updated = prev.map(pc => {
        if (pc.id === processCostId) {
          return {
            ...pc,
            progressPayments: pc.progressPayments.map((pp: ProgressPayment) =>
              pp.id === paymentId ? { ...pp, ...data } : pp
            ),
          };
        }
        return pc;
      });
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const deleteProgressPayment = useCallback((processCostId: string, paymentId: string) => {
    setProcessCosts(prev => {
      const updated = prev.map(pc => {
        if (pc.id === processCostId) {
          return {
            ...pc,
            progressPayments: pc.progressPayments.filter((pp: ProgressPayment) => pp.id !== paymentId),
          };
        }
        return pc;
      });
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const getByProject = useCallback((projectId: string) => {
    return processCosts.filter(pc => pc.projectId === projectId);
  }, [processCosts]);

  return {
    processCosts,
    loading,
    createProcessCost,
    updateProcessCost,
    deleteProcessCost,
    addChangeOrder,
    updateChangeOrder,
    deleteChangeOrder,
    addProgressPayment,
    updateProgressPayment,
    deleteProgressPayment,
    getByProject,
  };
}

// 月度进度申报（保持向后兼容）
export function useMonthlyProgresses() {
  const [progresses, setProgresses] = useState<MonthlyProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = localStorage.getItem('monthlyProgresses');
    if (data) {
      setProgresses(JSON.parse(data));
    } else {
      const sample: MonthlyProgress[] = [];
      setProgresses(sample);
    }
    setLoading(false);
  }, []);

  const saveToStorage = useCallback((data: MonthlyProgress[]) => {
    localStorage.setItem('monthlyProgresses', JSON.stringify(data));
  }, []);

  const createProgress = useCallback((data: Omit<MonthlyProgress, 'id' | 'createdAt'>) => {
    const progress: MonthlyProgress = {
      ...data,
      id: generateId('MP'),
      createdAt: new Date().toISOString(),
    };
    setProgresses(prev => {
      const updated = [...prev, progress];
      saveToStorage(updated);
      return updated;
    });
    return progress;
  }, [saveToStorage]);

  const updateProgress = useCallback((id: string, data: Partial<MonthlyProgress>) => {
    setProgresses(prev => {
      const updated = prev.map(p => p.id === id ? { ...p, ...data } : p);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const deleteProgress = useCallback((id: string) => {
    setProgresses(prev => {
      const updated = prev.filter(p => p.id !== id);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const getByProject = useCallback((projectId: string) => {
    return progresses.filter(p => p.projectId === projectId);
  }, [progresses]);

  const getByMonth = useCallback((projectId: string, month: string) => {
    return progresses.find(p => p.projectId === projectId && p.month === month);
  }, [progresses]);

  // 计算累计应收款
  const getCumulativeReceivable = useCallback((projectId: string) => {
    return progresses
      .filter(p => p.projectId === projectId)
      .reduce((sum, p) => sum + p.receivableAmount, 0);
  }, [progresses]);

  return {
    progresses,
    loading,
    createProgress,
    updateProgress,
    deleteProgress,
    getByProject,
    getByMonth,
    getCumulativeReceivable,
  };
}

export function useDesignChanges() {
  const [changes, setChanges] = useState<DesignChange[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = localStorage.getItem('designChanges');
    if (data) {
      setChanges(JSON.parse(data));
    } else {
      const sample: DesignChange[] = [];
      setChanges(sample);
    }
    setLoading(false);
  }, []);

  const saveToStorage = useCallback((data: DesignChange[]) => {
    localStorage.setItem('designChanges', JSON.stringify(data));
  }, []);

  const createChange = useCallback((data: Omit<DesignChange, 'id' | 'createdAt'>) => {
    const change: DesignChange = {
      ...data,
      id: generateId('DC'),
      createdAt: new Date().toISOString(),
    };
    setChanges(prev => {
      const updated = [...prev, change];
      saveToStorage(updated);
      return updated;
    });
    return change;
  }, [saveToStorage]);

  const updateChange = useCallback((id: string, data: Partial<DesignChange>) => {
    setChanges(prev => {
      const updated = prev.map(c => c.id === id ? { ...c, ...data } : c);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const deleteChange = useCallback((id: string) => {
    setChanges(prev => {
      const updated = prev.filter(c => c.id !== id);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const getByProject = useCallback((projectId: string) => {
    return changes.filter(c => c.projectId === projectId);
  }, [changes]);

  // 统计变更费用总额
  const getTotalImpact = useCallback((projectId: string) => {
    return changes
      .filter(c => c.projectId === projectId)
      .reduce((sum, c) => sum + c.costImpact, 0);
  }, [changes]);

  return {
    changes,
    loading,
    createChange,
    updateChange,
    deleteChange,
    getByProject,
    getTotalImpact,
  };
}

// ========== 模块四：竣工结算与闭环管理 ==========

export function useSettlements() {
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = localStorage.getItem('settlements');
    if (data) {
      setSettlements(JSON.parse(data));
    } else {
      const sample: Settlement[] = [];
      setSettlements(sample);
    }
    setLoading(false);
  }, []);

  const saveToStorage = useCallback((data: Settlement[]) => {
    localStorage.setItem('settlements', JSON.stringify(data));
  }, []);

  const createSettlement = useCallback((data: Omit<Settlement, 'id' | 'createdAt' | 'updatedAt' | 'documents'>) => {
    const settlement: Settlement = {
      ...data,
      id: generateId('ST'),
      documents: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setSettlements(prev => {
      const updated = [...prev, settlement];
      saveToStorage(updated);
      return updated;
    });
    return settlement;
  }, [saveToStorage]);

  const updateSettlement = useCallback((id: string, data: Partial<Settlement>) => {
    setSettlements(prev => {
      const updated = prev.map(s => 
        s.id === id 
          ? { ...s, ...data, updatedAt: new Date().toISOString() }
          : s
      );
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const deleteSettlement = useCallback((id: string) => {
    setSettlements(prev => {
      const updated = prev.filter(s => s.id !== id);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  // 结算资料管理
  const addDocument = useCallback((settlementId: string, doc: Omit<SettlementDocument, 'id' | 'settlementId' | 'uploadedAt'>) => {
    const document: SettlementDocument = {
      ...doc,
      id: generateId('DOC'),
      settlementId,
      uploadedAt: new Date().toISOString(),
    };
    setSettlements(prev => {
      const updated = prev.map(s => {
        if (s.id === settlementId) {
          return { ...s, documents: [...s.documents, document] };
        }
        return s;
      });
      saveToStorage(updated);
      return updated;
    });
    return document;
  }, [saveToStorage]);

  const removeDocument = useCallback((settlementId: string, docId: string) => {
    setSettlements(prev => {
      const updated = prev.map(s => {
        if (s.id === settlementId) {
          return { 
            ...s, 
            documents: s.documents.filter(d => d.id !== docId) 
          };
        }
        return s;
      });
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const getByProject = useCallback((projectId: string) => {
    return settlements.filter(s => s.projectId === projectId);
  }, [settlements]);

  // 获取状态统计
  const getStatusStats = useCallback((projectId?: string) => {
    const data = projectId ? settlements.filter(s => s.projectId === projectId) : settlements;
    return {
      pending: data.filter(s => s.status === 'pending').length,
      in_progress: data.filter(s => s.status === 'in_progress').length,
      auditing: data.filter(s => s.status === 'auditing').length,
      finalized: data.filter(s => s.status === 'finalized').length,
    };
  }, [settlements]);

  return {
    settlements,
    loading,
    createSettlement,
    updateSettlement,
    deleteSettlement,
    addDocument,
    removeDocument,
    getByProject,
    getStatusStats,
  };
}

// ========== 联动查询工具 ==========

// 获取项目完整成本数据（用于联动）
export function useProjectCostSummary(projectId: string) {
  const { estimates, getLatest } = useCostEstimates();
  const { contractCosts, getByProject: getContractCosts } = useContractCosts();
  const { progresses, getByProject: getProgresses, getCumulativeReceivable } = useMonthlyProgresses();
  const { changes, getByProject: getChanges, getTotalImpact } = useDesignChanges();
  const { settlements, getByProject: getSettlements } = useSettlements();

  const latestEstimate = getLatest(projectId);
  const projectContractCosts = getContractCosts(projectId);
  const projectProgresses = getProgresses(projectId);
  const projectChanges = getChanges(projectId);
  const projectSettlements = getSettlements(projectId);

  // 计算合同总造价
  const totalContractValue = projectContractCosts.reduce((sum, cc) => sum + cc.totalCost, 0);

  // 累计变更费用
  const totalChangeImpact = getTotalImpact(projectId);

  // 累计应收款
  const totalReceivable = getCumulativeReceivable(projectId);

  // 最新结算状态
  const latestSettlement = projectSettlements.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  )[0];

  return {
    latestEstimate,
    contractCosts: projectContractCosts,
    totalContractValue,
    progresses: projectProgresses,
    totalReceivable,
    changes: projectChanges,
    totalChangeImpact,
    settlement: latestSettlement,
  };
}