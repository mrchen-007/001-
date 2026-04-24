// 造价成本 4 大模块类型定义

// 模块一：前期成本测算管理
export interface CostEstimate {
  id: string;
  projectId: string;
  projectName: string;
  estimateDate: string;
  totalEstimate: number;        // 测算总价（万元）
  buildingArea: number;         // 建筑面积（㎡）
  unitPrice: number;            // 单位面积造价（元/㎡）
  grossProfitRate: number;      // 项目毛利率（%）
  estimatedCost: number;        // 测算成本（万元）
  estimatedRevenue: number;     // 测算收入（万元）
  files: EstimateFile[];
  status: 'draft' | 'submitted' | 'approved';
  createdAt: string;
  updatedAt: string;
}

export interface EstimateFile {
  id: string;
  name: string;
  type: 'excel' | 'pdf' | 'doc' | 'other';
  size: number;
  uploadDate: string;
}

// 模块二：合同造价与价款管理
export interface ContractPrice {
  id: string;
  projectId: string;
  projectName: string;
  contractNo: string;
  contractAmount: number;           // 合同总造价（万元）
  fixedPrice: number;               // 固定总价（万元）
  adjustablePrice: number;          // 可调总价（万元）
  priceAdjustmentMethod?: string;   // 价格调整方式
  paymentMethod: 'progress' | 'lumpsum' | 'installment';  // 支付方式
  paymentNodes: PaymentNode[];
  status: 'draft' | 'active' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface PaymentNode {
  id: string;
  stage: string;
  percentage: number;           // 节点支付比例（%）
  amount: number;               // 节点金额（万元）
  conditions: string;            // 付款条件
}

// 模块三：过程造价与成本管控
export interface ProcessControl {
  id: string;
  projectId: string;
  projectName: string;
  progressAmount: number;          // 进度金额（万元）
  progressPercentage: number;      // 进度比例（%）
  auditAmount?: number;            // 审核金额（万元）
  designChanges: DesignChange[];   // 设计变更
  siteVisas: SiteVisa[];           // 现场签证
  materialAdjustments: MaterialAdjustment[];  // 材料调差
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface DesignChange {
  id: string;
  name: string;
  description: string;
  costImpact: number;         // 费用影响（万元）
  status: 'pending' | 'approved' | 'rejected';
}

export interface SiteVisa {
  id: string;
  name: string;
  description: string;
  costImpact: number;         // 费用影响（万元）
  status: 'pending' | 'approved' | 'rejected';
}

export interface MaterialAdjustment {
  id: string;
  materialName: string;
  originalPrice: number;
  adjustedPrice: number;
  quantity: number;
  adjustmentAmount: number;
}

// 模块四：竣工结算与闭环管理
export interface FinalSettlement {
  id: string;
  projectId: string;
  projectName: string;
  settlementAmount: number;     // 结算金额（万元）
  contractAmount: number;       // 合同金额（万元）
  adjustmentAmount: number;     // 调整金额（万元）
  paidAmount: number;           // 已支付金额（万元）
  warrantyAmount: number;       // 质保金金额（万元）
  warrantyRate: number;         // 质保金比例（%）
  auditResult?: string;         // 审计结果
  documents: SettlementDoc[];
  status: 'draft' | 'submitted' | 'auditing' | 'confirmed' | 'paid';
  createdAt: string;
  updatedAt: string;
}

export interface SettlementDoc {
  id: string;
  name: string;
  type: 'acceptance' | 'settlement' | 'audit' | 'other';
  size?: number;
  uploadDate: string;
}

// 4 大模块概览统计
export interface CostModuleStats {
  module1: {
    totalEstimates: number;
    totalEstimateAmount: number;
    avgProfitRate: number;
  };
  module2: {
    totalContracts: number;
    totalContractAmount: number;
    fixedPriceCount: number;
  };
  module3: {
    totalMonths: number;
    totalOutputValue: number;
    totalReceivable: number;
    totalChanges: number;
  };
  module4: {
    totalSettlements: number;
    finalizedCount: number;
    totalFinalAmount: number;
  };
}