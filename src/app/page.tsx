"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, FolderClock, LayoutDashboard, LifeBuoy, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { generateAnalysisWithLLM } from "@/lib/ai";
import { templateProjects } from "@/lib/mock-data";
import { upsertProject } from "@/lib/storage";
import type { GenerateAnalysisInput, OutputPurpose, PlanDepth } from "@/types/domain";

const outputs: OutputPurpose[] = ["行业分析", "产品方案", "转型学习", "面试作品集", "咨询交付", "创业验证"];
const depths: PlanDepth[] = ["快速版", "标准版", "深度版"];

const defaultForm: GenerateAnalysisInput = {
  industry: "",
  scenario: "",
  targetCustomer: "",
  companyType: "",
  painPoints: "",
  productDirection: "",
  outputPurpose: "产品方案",
  depth: "标准版",
};

export default function HomePage() {
  const [form, setForm] = useState<GenerateAnalysisInput>(defaultForm);
  const [loading, setLoading] = useState(false);
  const [templateLoading, setTemplateLoading] = useState<string | null>(null);
  const router = useRouter();

  const onGenerate = async () => {
    if (!form.industry || !form.scenario) {
      toast.warning("请先填写目标行业和具体场景");
      return;
    }
    setLoading(true);
    try {
      const project = await generateAnalysisWithLLM(form);
      upsertProject(project);
      toast.success("四层拆解方案已生成");
      router.push(`/workspace/${project.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "生成失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="sticky top-0 z-20 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between px-6">
          <div className="font-semibold">AI Transformation Canvas</div>
          <nav className="hidden items-center gap-6 text-sm text-zinc-600 md:flex">
            <a href="#" className="hover:text-zinc-900">工作台</a>
            <a href="/history" className="hover:text-zinc-900">历史项目</a>
            <a href="#" className="hover:text-zinc-900">模板库</a>
            <a href="#" className="hover:text-zinc-900">帮助</a>
          </nav>
          <Button className="bg-indigo-600 hover:bg-indigo-500">新建分析</Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] px-6 py-12">
        <section className="mb-10 space-y-4">
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight">把任意行业场景，拆成一套可落地的 AI 产品方案</h1>
          <p className="max-w-3xl text-zinc-600">
            输入行业和场景，自动生成业务层、AI 应用层、产品层、交付层四层拆解，并支持继续与 AI 深挖每个模块。
          </p>
        </section>

        <Card className="rounded-2xl border-zinc-200 shadow-sm">
          <CardHeader>
            <CardTitle>创建分析</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Input placeholder="目标行业（如：教育行业）" value={form.industry} onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))} />
            <Input placeholder="具体场景（如：招生转化 AI 助手）" value={form.scenario} onChange={(e) => setForm((p) => ({ ...p, scenario: e.target.value }))} />
            <Input placeholder="目标客户（可选）" value={form.targetCustomer} onChange={(e) => setForm((p) => ({ ...p, targetCustomer: e.target.value }))} />
            <Input placeholder="企业类型（可选）" value={form.companyType} onChange={(e) => setForm((p) => ({ ...p, companyType: e.target.value }))} />
            <Textarea className="md:col-span-2" placeholder="当前痛点（可选）" value={form.painPoints} onChange={(e) => setForm((p) => ({ ...p, painPoints: e.target.value }))} />
            <div>
              <Select
                value={form.outputPurpose}
                onValueChange={(value) => value && setForm((p) => ({ ...p, outputPurpose: value as OutputPurpose }))}
              >
                <SelectTrigger><SelectValue placeholder="输出用途" /></SelectTrigger>
                <SelectContent>{outputs.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Select
                value={form.depth}
                onValueChange={(value) => value && setForm((p) => ({ ...p, depth: value as PlanDepth }))}
              >
                <SelectTrigger><SelectValue placeholder="方案深度" /></SelectTrigger>
                <SelectContent>{depths.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2 space-y-2">
              <Button onClick={onGenerate} disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500">
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" />
                    生成中，请耐心等待...
                  </>
                ) : (
                  <>
                    生成四层拆解方案
                    <ArrowRight />
                  </>
                )}
              </Button>
              {loading ? <p className="text-center text-xs text-zinc-500">正在进行多层拆解与模块增强，通常需要 10-30 秒。</p> : null}
            </div>
          </CardContent>
        </Card>

        <section className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">示例模板</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {templateProjects.map((project) => (
              <Card key={project.id} className="group cursor-pointer rounded-xl border-zinc-200 transition hover:-translate-y-0.5 hover:shadow-md" onClick={async () => {
                try {
                  setTemplateLoading(project.id);
                  setForm((prev) => ({
                    ...prev,
                    industry: project.industry,
                    scenario: project.scenario,
                    outputPurpose: project.outputPurpose,
                    depth: project.depth,
                  }));
                  toast.message("已填充示例，正在生成");
                  const newProject = await generateAnalysisWithLLM({
                    industry: project.industry,
                    scenario: project.scenario,
                    targetCustomer: project.targetUser,
                    painPoints: project.painPoints,
                    outputPurpose: project.outputPurpose,
                    depth: project.depth,
                  });
                  upsertProject(newProject);
                  router.push(`/workspace/${newProject.id}`);
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "模板生成失败，请稍后重试");
                } finally {
                  setTemplateLoading(null);
                }
              }}>
                <CardContent className="space-y-3 p-5">
                  <div className="text-sm text-zinc-500">{project.industry}</div>
                  <div className="text-base font-semibold">{project.name}</div>
                  <div className="text-sm text-zinc-600">{project.scenario}</div>
                  {templateLoading === project.id ? (
                    <div className="flex items-center gap-2 text-xs text-indigo-600">
                      <Loader2 className="size-3 animate-spin" />
                      正在生成，请耐心等待...
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-4 text-sm text-zinc-600 md:grid-cols-4">
          <div className="rounded-xl border bg-white p-4"><LayoutDashboard className="mb-2 size-4 text-indigo-600" />卡片式工作台</div>
          <div className="rounded-xl border bg-white p-4"><FolderClock className="mb-2 size-4 text-indigo-600" />历史项目追溯</div>
          <div className="rounded-xl border bg-white p-4"><BookOpen className="mb-2 size-4 text-indigo-600" />模块持续深挖</div>
          <div className="rounded-xl border bg-white p-4"><LifeBuoy className="mb-2 size-4 text-indigo-600" />咨询与面试双输出</div>
        </section>
      </main>
    </div>
  );
}
