import { NextResponse } from "next/server";
import { deepseekChat } from "@/lib/deepseek";
import type { ChatMessage, ModuleData, Project } from "@/types/domain";

interface ChatRequestBody {
  messages: ChatMessage[];
  project: Project;
  module: ModuleData;
}

export async function POST(req: Request) {
  const body = (await req.json()) as ChatRequestBody;
  const latest = body.messages[body.messages.length - 1];

  if (!process.env.DEEPSEEK_API_KEY) {
    return NextResponse.json({
      message: {
        id: `msg-${Math.random().toString(36).slice(2, 8)}`,
        role: "assistant",
        timestamp: new Date().toISOString(),
        contextModuleId: body.module.id,
        content: `当前未配置 DeepSeek API Key，已使用本地兜底回复。\n你提到：${latest?.content ?? "（空）"}\n建议继续展开该模块的目标、流程、指标与风险。`,
      } satisfies ChatMessage,
      source: "mock",
    });
  }

  try {
    const content = await deepseekChat({
      messages: [
        {
          role: "system",
          content:
            "你是AI行业应用拆解顾问。请输出简洁、专业、可执行的中文回答，优先给结构化建议和下一步动作。",
        },
        {
          role: "user",
          content: [
            `项目：${body.project.name}`,
            `行业：${body.project.industry}`,
            `场景：${body.project.scenario}`,
            `当前层级ID：${body.module.layerId}`,
            `当前模块：${body.module.title}`,
            `模块摘要：${body.module.summary}`,
            `用户问题：${latest?.content ?? ""}`,
            "请给出：1) 关键判断 2) 3-5条行动建议 3) 一版可直接复用的表达。",
          ].join("\n"),
        },
      ],
      temperature: 0.6,
    });

    return NextResponse.json({
      message: {
        id: `msg-${Math.random().toString(36).slice(2, 8)}`,
        role: "assistant",
        timestamp: new Date().toISOString(),
        contextModuleId: body.module.id,
        content,
      } satisfies ChatMessage,
      source: "deepseek",
    });
  } catch (error) {
    return NextResponse.json({
      message: {
        id: `msg-${Math.random().toString(36).slice(2, 8)}`,
        role: "assistant",
        timestamp: new Date().toISOString(),
        contextModuleId: body.module.id,
        content: "DeepSeek 请求失败，已自动降级。请稍后重试，或检查 API Key 与网络配置。",
      } satisfies ChatMessage,
      source: "mock-fallback",
      error: error instanceof Error ? error.message : "对话请求失败",
    });
  }
}

