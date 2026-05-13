import { mockGenerateAnalysis } from "@/lib/mock-data";
import type { ChatMessage, GenerateAnalysisInput, ModuleData, Project } from "@/types/domain";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function generateAnalysisWithLLM(input: GenerateAnalysisInput): Promise<Project> {
  try {
    const response = await fetch("/api/analysis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!response.ok) throw new Error("analysis api failed");
    const data = (await response.json()) as { project?: Project; source?: string; error?: string };
    if (data.source === "mock-fallback" && data.error) {
      throw new Error(`生成已降级：${data.error}`);
    }
    if (data.project) return data.project;
  } catch {
    await sleep(150);
    throw new Error("生成失败：请求超时或服务暂不可用，请稍后重试。");
  }
  return mockGenerateAnalysis(input);
}

export async function chatWithModuleContext(
  messages: ChatMessage[],
  project: Project,
  module: ModuleData,
): Promise<ChatMessage> {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, project, module }),
    });
    if (!response.ok) throw new Error("chat api failed");
    const data = (await response.json()) as { message?: ChatMessage; source?: string; error?: string };
    if (data.source === "mock-fallback" && data.error) {
      throw new Error(`AI 回复已降级：${data.error}`);
    }
    if (data.message) return data.message;
  } catch {
    await sleep(150);
    throw new Error("AI 对话失败：请求超时或服务异常，请稍后重试。");
  }
  const latest = messages[messages.length - 1];
  return {
    id: `msg-${Math.random().toString(36).slice(2, 8)}`,
    role: "assistant",
    timestamp: new Date().toISOString(),
    contextModuleId: module.id,
    content: `接口暂不可用，已本地兜底。\n你提到：${latest?.content ?? "（空）"}\n建议下一步：先明确目标、再列MVP范围、最后定义指标与风险。`,
  };
}

