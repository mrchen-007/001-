// 造价成本 4 大模块 localStorage 存储工具
import type {
  CostEstimate,
  ContractPrice,
  ProcessControl,
  FinalSettlement
} from './costTypes';

const STORAGE_KEYS = {
  COST_ESTIMATES: 'cost_estimates',
  CONTRACT_PRICES: 'contract_prices',
  PROCESS_CONTROLS: 'process_controls',
  FINAL_SETTLEMENTS: 'final_settlements',
};

// 通用存储方法
const storage = {
  get<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  },

  set<T>(key: string, data: T[]): void {
    localStorage.setItem(key, JSON.stringify(data));
  },

  add<T>(key: string, item: T): void {
    const items = storage.get<T>(key);
    items.push(item);
    storage.set(key, items);
  },

  update<T extends { id: string }>(key: string, item: T): void {
    const items = storage.get<T>(key);
    const index = items.findIndex(i => i.id === item.id);
    if (index !== -1) {
      items[index] = item;
      storage.set(key, items);
    }
  },

  delete(key: string, id: string): void {
    const items = storage.get(key);
    const filtered = items.filter(i => i.id !== id);
    storage.set(key, filtered);
  },

  getById<T extends { id: string }>(key: string, id: string): T | null {
    const items = storage.get<T>(key);
    return items.find(i => i.id === id) || null;
  },
};

// 模块一：前期成本测算管理
export const costEstimateStorage = {
  getAll: () => storage.get<CostEstimate>(STORAGE_KEYS.COST_ESTIMATES),
  getById: (id: string) => storage.getById<CostEstimate>(STORAGE_KEYS.COST_ESTIMATES, id),
  add: (item: CostEstimate) => storage.add(STORAGE_KEYS.COST_ESTIMATES, item),
  update: (item: CostEstimate) => storage.update(STORAGE_KEYS.COST_ESTIMATES, item),
  delete: (id: string) => storage.delete(STORAGE_KEYS.COST_ESTIMATES, id),
  getByProjectId: (projectId: string) => 
    storage.get<CostEstimate>(STORAGE_KEYS.COST_ESTIMATES).filter(i => i.projectId === projectId),
};

// 模块二：合同造价与价款管理
export const contractPriceStorage = {
  getAll: () => storage.get<ContractPrice>(STORAGE_KEYS.CONTRACT_PRICES),
  getById: (id: string) => storage.getById<ContractPrice>(STORAGE_KEYS.CONTRACT_PRICES, id),
  add: (item: ContractPrice) => storage.add(STORAGE_KEYS.CONTRACT_PRICES, item),
  update: (item: ContractPrice) => storage.update(STORAGE_KEYS.CONTRACT_PRICES, item),
  delete: (id: string) => storage.delete(STORAGE_KEYS.CONTRACT_PRICES, id),
  getByProjectId: (projectId: string) => 
    storage.get<ContractPrice>(STORAGE_KEYS.CONTRACT_PRICES).filter(i => i.projectId === projectId),
};

// 模块三：过程造价与成本管控
export const processControlStorage = {
  getAll: () => storage.get<ProcessControl>(STORAGE_KEYS.PROCESS_CONTROLS),
  getById: (id: string) => storage.getById<ProcessControl>(STORAGE_KEYS.PROCESS_CONTROLS, id),
  add: (item: ProcessControl) => storage.add(STORAGE_KEYS.PROCESS_CONTROLS, item),
  update: (item: ProcessControl) => storage.update(STORAGE_KEYS.PROCESS_CONTROLS, item),
  delete: (id: string) => storage.delete(STORAGE_KEYS.PROCESS_CONTROLS, id),
  getByProjectId: (projectId: string) =>
    storage.get<ProcessControl>(STORAGE_KEYS.PROCESS_CONTROLS).filter(i => i.projectId === projectId),
};

// 模块四：竣工结算与闭环管理
export const finalSettlementStorage = {
  getAll: () => storage.get<FinalSettlement>(STORAGE_KEYS.FINAL_SETTLEMENTS),
  getById: (id: string) => storage.getById<FinalSettlement>(STORAGE_KEYS.FINAL_SETTLEMENTS, id),
  add: (item: FinalSettlement) => storage.add(STORAGE_KEYS.FINAL_SETTLEMENTS, item),
  update: (item: FinalSettlement) => storage.update(STORAGE_KEYS.FINAL_SETTLEMENTS, item),
  delete: (id: string) => storage.delete(STORAGE_KEYS.FINAL_SETTLEMENTS, id),
  getByProjectId: (projectId: string) => 
    storage.get<FinalSettlement>(STORAGE_KEYS.FINAL_SETTLEMENTS).filter(i => i.projectId === projectId),
};

// 生成唯一 ID
export const generateId = () => `ID_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// 格式化金额（万元）
export const formatAmount = (amount: number) => `¥${amount.toFixed(2)}万`;

// 格式化百分比
export const formatPercent = (value: number) => `${value.toFixed(1)}%`;

// 状态文本映射
export const getStatusText = {
  estimate: {
    draft: '草稿',
    submitted: '已提交',
    approved: '已审核',
  },
  contract: {
    draft: '草稿',
    active: '执行中',
    completed: '已完成',
  },
  process: {
    pending: '待审核',
    approved: '已批准',
    rejected: '已拒绝',
  },
  settlement: {
    draft: '草稿',
    submitted: '已提交',
    auditing: '审计中',
    confirmed: '已确认',
    paid: '已支付',
  },
  change: {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
  },
  visa: {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
  },
};