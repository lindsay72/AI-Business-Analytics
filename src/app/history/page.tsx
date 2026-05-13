"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { deleteProjectById, getProjects } from "@/lib/storage";
import type { Project } from "@/types/domain";

export default function HistoryPage() {
  const [projects, setProjects] = useState<Project[]>(() => getProjects());
  const router = useRouter();

  const onDelete = (id: string) => {
    setProjects(deleteProjectById(id));
    toast.success("已删除项目（前端模拟）");
  };

  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-10">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">历史项目</h1>
          <Button onClick={() => router.push("/")}>新建分析</Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id} className="rounded-xl border-zinc-200 bg-white shadow-sm">
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-semibold">{project.name}</h2>
                  <Badge variant="outline">{project.status}</Badge>
                </div>
                <div className="text-sm text-zinc-600">行业：{project.industry}</div>
                <div className="text-sm text-zinc-600">场景：{project.scenario}</div>
                <div className="text-sm text-zinc-600">输出用途：{project.outputPurpose}</div>
                <div className="text-xs text-zinc-500">创建：{new Date(project.createdAt).toLocaleString()}</div>
                <div className="text-xs text-zinc-500">更新：{new Date(project.updatedAt).toLocaleString()}</div>
                <div className="flex gap-2 pt-2">
                  <Button size="sm" className="bg-indigo-600 hover:bg-indigo-500" onClick={() => router.push(`/workspace/${project.id}`)}>打开</Button>
                  <Button size="sm" variant="outline" onClick={() => onDelete(project.id)}>
                    <Trash2 />
                    删除
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}

