export type OutputPurpose =
  | "行业分析"
  | "产品方案"
  | "转型学习"
  | "面试作品集"
  | "咨询交付"
  | "创业验证";

export type PlanDepth = "快速版" | "标准版" | "深度版";

export interface GenerateAnalysisInput {
  industry: string;
  scenario: string;
  targetCustomer?: string;
  companyType?: string;
  painPoints?: string;
  productDirection?: string;
  outputPurpose: OutputPurpose;
  depth: PlanDepth;
}

export interface ModuleData {
  id: string;
  layerId: string;
  title: string;
  summary: string;
  tags: string[];
  bullets: string[];
  detail: string;
  deliverables: string[];
  risks: string[];
  suggestedPrompts: string[];
}

export interface LayerData {
  id: string;
  name: string;
  title: string;
  description: string;
  modules: ModuleData[];
}

export interface Project {
  id: string;
  name: string;
  industry: string;
  scenario: string;
  targetUser?: string;
  painPoints?: string;
  outputPurpose: OutputPurpose;
  depth: PlanDepth;
  createdAt: string;
  updatedAt: string;
  status: "已生成" | "草稿";
  layers: LayerData[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  contextModuleId: string;
}
