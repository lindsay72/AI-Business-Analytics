import { NextResponse } from "next/server";
import { deepseekChat } from "@/lib/deepseek";
import { mockGenerateAnalysis } from "@/lib/mock-data";
import type { GenerateAnalysisInput, ModuleData, Project } from "@/types/domain";

function safeJsonParse<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function mergeProject(base: Project, patches: Partial<ModuleData>[]): Project {
  const byTitle = new Map(patches.map((m) => [m.title, m]));
  const nextLayers = base.layers.map((layer) => ({
    ...layer,
    modules: layer.modules.map((module) => {
      const patch = byTitle.get(module.title);
      if (!patch) return module;
      return {
        ...module,
        summary: patch.summary ?? module.summary,
        tags: patch.tags && patch.tags.length > 0 ? patch.tags : module.tags,
        bullets: patch.bullets && patch.bullets.length > 0 ? patch.bullets : module.bullets,
        detail: patch.detail ?? module.detail,
        deliverables: patch.deliverables && patch.deliverables.length > 0 ? patch.deliverables : module.deliverables,
        risks: patch.risks && patch.risks.length > 0 ? patch.risks : module.risks,
        suggestedPrompts:
          patch.suggestedPrompts && patch.suggestedPrompts.length > 0 ? patch.suggestedPrompts : module.suggestedPrompts,
      };
    }),
  }));
  return { ...base, layers: nextLayers };
}

export async function POST(req: Request) {
  const input = (await req.json()) as GenerateAnalysisInput;
  const base = mockGenerateAnalysis(input);

  if (!process.env.DEEPSEEK_API_KEY) {
    return NextResponse.json({ project: base, source: "mock" });
  }

  try {
    const prompt = [
      "你是资深AI产品架构师，请基于输入生成四层拆解模块增强信息。",
      "输出必须是 JSON，字段为 modules，值为数组。",
      "每个数组项字段：title, summary, tags, bullets, detail, deliverables, risks, suggestedPrompts。",
      "要求：title 必须与给定模块名严格一致；bullets 3-5条；deliverables/risks/suggestedPrompts 各2-4条。",
      `输入行业：${input.industry}`,
      `输入场景：${input.scenario}`,
      `输出用途：${input.outputPurpose}`,
      `方案深度：${input.depth}`,
      `模块列表：${base.layers.flatMap((l) => l.modules.map((m) => m.title)).join("、")}`,
    ].join("\n");

    const content = await deepseekChat({
      messages: [
        { role: "system", content: "你只输出合法 JSON，不要 markdown。"},
        { role: "user", content: prompt },
      ],
      temperature: 0.5,
      responseFormat: { type: "json_object" },
    });

    const parsed = safeJsonParse<{ modules?: Partial<ModuleData>[] }>(content);
    const merged = mergeProject(base, parsed?.modules ?? []);
    return NextResponse.json({ project: merged, source: "deepseek" });
  } catch (error) {
    return NextResponse.json({
      project: base,
      source: "mock-fallback",
      error: error instanceof Error ? error.message : "生成失败，请稍后重试",
    });
  }
}

