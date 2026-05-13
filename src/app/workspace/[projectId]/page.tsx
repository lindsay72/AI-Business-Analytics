"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Brain,
  Briefcase,
  FileOutput,
  LayoutDashboard,
  MessageSquare,
  Rocket,
  Save,
  Sparkles,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { chatWithModuleContext, generateAnalysisWithLLM } from "@/lib/ai";
import { getProjectById, upsertProject } from "@/lib/storage";
import type { ChatMessage, ModuleData, Project } from "@/types/domain";

const layerIcons: Record<string, ReactNode> = {
  business: <Briefcase className="size-4" />,
  ai: <Brain className="size-4" />,
  product: <LayoutDashboard className="size-4" />,
  delivery: <Rocket className="size-4" />,
};

const quickPrompts = ["继续展开", "生成 PRD", "生成流程图", "生成技术方案", "转成作品集", "转成咨询方案", "给出面试讲法"];

export default function WorkspacePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<Project | null>(() => getProjectById(projectId) ?? null);
  const [activeModule, setActiveModule] = useState<ModuleData | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatting, setChatting] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const msgCounter = useRef(0);
  const router = useRouter();

  useEffect(() => {
    if (!project) {
      toast.error("项目不存在");
      router.push("/");
    }
  }, [project, router]);

  const currentLayer = useMemo(() => {
    if (!project || !activeModule) return "";
    return project.layers.find((l) => l.id === activeModule.layerId)?.name ?? "";
  }, [project, activeModule]);

  if (!project) return null;

  const onSave = () => {
    upsertProject({ ...project, updatedAt: new Date().toISOString() });
    toast.success("项目已保存");
  };

  const onRegenerate = async () => {
    try {
      setRegenerating(true);
      const regenerated = await generateAnalysisWithLLM({
        industry: project.industry,
        scenario: project.scenario,
        outputPurpose: project.outputPurpose,
        depth: project.depth,
        targetCustomer: project.targetUser,
        painPoints: project.painPoints,
      });
      const next = { ...regenerated, id: project.id, name: project.name };
      setProject(next);
      upsertProject(next);
      toast.success("已重新生成");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "重新生成失败，请稍后重试");
    } finally {
      setRegenerating(false);
    }
  };

  const openChat = (module: ModuleData) => {
    setActiveModule(module);
    setChatOpen(true);
    if (messages.length === 0) {
      setMessages([
        {
          id: "seed-msg",
          role: "assistant",
          content: `你可以围绕「${module.title}」继续追问，我会按当前项目上下文生成更细拆解。`,
          timestamp: new Date().toISOString(),
          contextModuleId: module.id,
        },
      ]);
    }
  };

  const sendMessage = async (content: string) => {
    if (!activeModule || !content.trim()) return;
    const userMsg: ChatMessage = {
      id: `user-${msgCounter.current++}`,
      role: "user",
      content,
      timestamp: new Date().toISOString(),
      contextModuleId: activeModule.id,
    };
    setChatInput("");
    setMessages((prev) => [...prev, userMsg]);
    setChatting(true);
    try {
      const aiMsg = await chatWithModuleContext([...messages, userMsg], project, activeModule);
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "AI 对话失败，请稍后重试");
    } finally {
      setChatting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <aside className="hidden w-[260px] shrink-0 border-r bg-white p-4 lg:block">
        <div className="mb-4 text-sm text-zinc-500">当前项目</div>
        <div className="mb-6 font-semibold">{project.name}</div>
        <div className="space-y-2">
          {project.layers.map((layer) => (
            <a key={layer.id} href={`#${layer.id}`} className="flex items-center gap-2 rounded-md px-2 py-2 text-sm text-zinc-700 hover:bg-zinc-100">
              {layerIcons[layer.id]}
              {layer.name}
            </a>
          ))}
        </div>
        <div className="mt-6 border-t pt-4">
          <div className="mb-2 text-xs text-zinc-500">生成物</div>
          {["PRD", "用户流程", "页面模块", "技术架构", "MVP 计划", "商业化方案"].map((item) => (
            <div key={item} className="py-1 text-sm text-zinc-700">{item}</div>
          ))}
          <div className="mt-4 py-1 text-sm text-zinc-700">历史版本</div>
          <div className="py-1 text-sm text-zinc-700">导出</div>
        </div>
      </aside>

      <div className="flex-1">
        <header className="sticky top-0 z-10 border-b bg-white/90 px-6 py-4 backdrop-blur">
          <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4">
            <div>
              <h1 className="text-lg font-semibold">{project.name}</h1>
              <div className="mt-1 flex items-center gap-2 text-sm text-zinc-500">
                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">已生成</Badge>
                <span>更新时间 {new Date(project.updatedAt).toLocaleString()}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" onClick={onRegenerate} disabled={regenerating}>
                {regenerating ? <Loader2 className="animate-spin" /> : null}
                {regenerating ? "生成中..." : "重新生成"}
              </Button>
              <Button onClick={onSave} className="bg-indigo-600 hover:bg-indigo-500"><Save />保存</Button>
              <Button variant="outline"><FileOutput />导出 Markdown</Button>
              <Button variant="outline">导出 PDF</Button>
              <Button variant="outline">分享</Button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] space-y-6 p-6">
          {project.layers.map((layer) => (
            <section key={layer.id} id={layer.id} className="rounded-2xl border bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <span className="text-indigo-600">{layerIcons[layer.id] ?? <Sparkles className="size-4" />}</span>
                <h2 className="text-xl font-semibold">{layer.title}</h2>
              </div>
              <p className="mb-4 text-sm text-zinc-600">{layer.description}</p>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {layer.modules.map((module) => (
                  <Card key={module.id} className="rounded-xl border-zinc-200 transition hover:-translate-y-0.5 hover:shadow-md">
                    <CardHeader className="space-y-2 pb-3">
                      <CardTitle className="text-base">{module.title}</CardTitle>
                      <p className="text-sm text-zinc-600">{module.summary}</p>
                      <div className="flex flex-wrap gap-1">
                        {module.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                        ))}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ul className="list-disc space-y-1 pl-4 text-sm text-zinc-700">
                        {module.bullets.slice(0, 5).map((item) => <li key={item}>{item}</li>)}
                      </ul>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" onClick={() => { setActiveModule(module); setDetailOpen(true); }}>深入分析</Button>
                        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-500" onClick={() => openChat(module)}><MessageSquare />和 AI 讨论</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </main>
      </div>

      <Sheet open={chatOpen} onOpenChange={setChatOpen}>
        <SheetContent className="w-[380px] overflow-hidden p-0 sm:max-w-[380px]">
          <SheetHeader className="border-b p-4">
            <SheetTitle>AI 对话</SheetTitle>
            <div className="space-y-1 text-xs text-zinc-500">
              <div>当前项目：{project.name}</div>
              <div>当前层级：{currentLayer || "-"}</div>
              <div>当前模块：{activeModule?.title || "-"}</div>
            </div>
          </SheetHeader>
          <div className="flex h-full flex-col">
            <ScrollArea className="h-[calc(100vh-230px)] p-4">
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div key={msg.id} className={`rounded-lg border p-3 text-sm ${msg.role === "assistant" ? "bg-zinc-100" : "bg-indigo-50"}`}>
                    <div className="mb-1 text-xs text-zinc-500">{msg.role === "assistant" ? "AI" : "你"}</div>
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>
                ))}
                {chatting ? (
                  <div className="rounded-lg border bg-zinc-100 p-3 text-sm">
                    <div className="mb-1 text-xs text-zinc-500">AI</div>
                    <div className="flex items-center gap-2 text-zinc-600">
                      <Loader2 className="size-3 animate-spin" />
                      正在思考中，请耐心等待...
                    </div>
                  </div>
                ) : null}
              </div>
            </ScrollArea>
            <div className="space-y-2 border-t p-4">
              <div className="flex flex-wrap gap-2">
                {quickPrompts.map((item) => (
                  <Button key={item} variant="outline" size="sm" className="h-7 text-xs" onClick={() => sendMessage(item)}>
                    {item}
                  </Button>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="继续追问这个模块，例如：帮我展开成 PRD / 帮我做成面试表达 / 帮我生成页面流程"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMessage(chatInput);
                  }}
                />
                <Button disabled={chatting} onClick={() => sendMessage(chatInput)}>
                  {chatting ? <Loader2 className="animate-spin" /> : null}
                  {chatting ? "发送中..." : "发送"}
                </Button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{activeModule?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm text-zinc-700">
            <p><strong>当前摘要：</strong>{activeModule?.summary}</p>
            <p><strong>详细拆解：</strong>{activeModule?.detail}</p>
            <div><strong>可落地产物：</strong>{activeModule?.deliverables.join("、")}</div>
            <div><strong>风险提示：</strong>{activeModule?.risks.join("、")}</div>
            <div><strong>相关下一步：</strong>{activeModule?.suggestedPrompts.join("、")}</div>
            <div className="flex gap-2 pt-2">
              <Button onClick={() => { if (activeModule) { openChat(activeModule); setDetailOpen(false); } }}>继续和 AI 讨论</Button>
              <Button variant="outline">生成文档</Button>
              <Button variant="outline">添加到方案大纲</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

