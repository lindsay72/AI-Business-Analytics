import type {
  GenerateAnalysisInput,
  LayerData,
  ModuleData,
  OutputPurpose,
  PlanDepth,
  Project,
} from "@/types/domain";

const layerDefs = [
  { id: "business", name: "业务层", title: "业务层：行业问题、用户角色与商业价值" },
  { id: "ai", name: "AI 应用层", title: "AI 应用层：模型能力、数据、工作流与评估" },
  { id: "product", name: "产品层", title: "产品层：功能模块、页面结构与用户体验" },
  { id: "delivery", name: "交付层", title: "交付层：POC、实施、商业化与客户成功" },
] as const;

const moduleTitles = {
  business: ["目标客户", "核心业务痛点", "用户角色", "当前业务流程", "AI 介入机会", "ROI 与业务指标", "风险与限制"],
  ai: ["AI 能力选择", "数据来源", "RAG 知识库设计", "Agent 工作流", "Prompt / 工具调用", "质量评估", "安全与幻觉控制", "Human-in-the-loop 机制"],
  product: ["产品定位", "MVP 范围", "核心用户流程", "页面模块设计", "角色权限", "数据看板", "产品指标", "版本路线图"],
  delivery: ["售前话术", "POC 方案", "数据初始化", "实施上线流程", "客户培训", "定价方式", "验收指标", "续费与增购"],
} as const;

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function buildModule(layerId: string, title: string, industry: string, scenario: string): ModuleData {
  const tagsByLayer: Record<string, string[]> = {
    business: ["场景分析", "增长", "业务价值"],
    ai: ["RAG", "Agent", "LLM", "Workflow", "Evaluation"],
    product: ["MVP", "UX", "指标"],
    delivery: ["POC", "实施", "商业化"],
  };
  return {
    id: uid("module"),
    layerId,
    title,
    summary: `${industry}在「${scenario}」场景下的${title}关键决策点。`,
    tags: tagsByLayer[layerId] ?? [],
    bullets: [
      `围绕${industry}的一线流程梳理当前瓶颈与可优化链路`,
      `定义${title}在该场景中的优先级、边界和验收标准`,
      `明确阶段性推进路径，先验证高价值再扩展`,
    ],
    detail: `该模块聚焦${industry}在${scenario}中的${title}，建议先从可量化的单点价值切入，再迭代到跨团队协同与规模化落地。`,
    deliverables: ["模块拆解文档", "执行清单", "阶段性里程碑", "风险跟踪表"],
    risks: ["数据质量不稳定", "业务团队协同成本偏高", "早期预期管理不足导致落地阻力"],
    suggestedPrompts: [
      "帮我展开成 PRD",
      "帮我转成面试讲法",
      "给我一版咨询交付表达",
      "给出 MVP 3 周执行计划",
    ],
  };
}

function buildLayers(industry: string, scenario: string): LayerData[] {
  return layerDefs.map((layer) => ({
    id: layer.id,
    name: layer.name,
    title: layer.title,
    description: `${layer.name}围绕${industry}在${scenario}下的落地拆解。`,
    modules: moduleTitles[layer.id].map((title) => buildModule(layer.id, title, industry, scenario)),
  }));
}

export function mockGenerateAnalysis(input: GenerateAnalysisInput): Project {
  const now = new Date().toISOString();
  return {
    id: uid("project"),
    name: `${input.industry}｜${input.scenario}`,
    industry: input.industry,
    scenario: input.scenario,
    targetUser: input.targetCustomer,
    painPoints: input.painPoints,
    outputPurpose: input.outputPurpose,
    depth: input.depth,
    createdAt: now,
    updatedAt: now,
    status: "已生成",
    layers: buildLayers(input.industry, input.scenario),
  };
}

function projectSeed(
  name: string,
  industry: string,
  scenario: string,
  outputPurpose: OutputPurpose,
  depth: PlanDepth,
): Project {
  const base = mockGenerateAnalysis({
    industry,
    scenario,
    outputPurpose,
    depth,
    targetCustomer: "业务负责人",
    painPoints: "效率低、质量不稳定",
  });
  return { ...base, name };
}

export const templateProjects: Project[] = [
  projectSeed("教育行业｜招生转化 AI 助手", "教育行业", "招生转化 AI 助手", "产品方案", "标准版"),
  projectSeed("toB 软件行业｜标书 AI 生成系统", "toB 软件行业", "标书 AI 生成系统", "咨询交付", "深度版"),
  projectSeed("高端旅游行业｜AI 定制旅行顾问", "高端旅游行业", "AI 定制旅行顾问", "创业验证", "标准版"),
];

