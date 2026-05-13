import { templateProjects } from "@/lib/mock-data";
import type { Project } from "@/types/domain";

const STORAGE_KEY = "ai-industry-workbench-projects";

export function getProjects(): Project[] {
  if (typeof window === "undefined") return templateProjects;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(templateProjects));
    return templateProjects;
  }
  try {
    const parsed = JSON.parse(raw) as Project[];
    return parsed.length > 0 ? parsed : templateProjects;
  } catch {
    return templateProjects;
  }
}

export function upsertProject(project: Project): Project[] {
  const projects = getProjects();
  const index = projects.findIndex((item) => item.id === project.id);
  const next = [...projects];
  if (index >= 0) {
    next[index] = { ...project, updatedAt: new Date().toISOString() };
  } else {
    next.unshift(project);
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function deleteProjectById(id: string): Project[] {
  const next = getProjects().filter((item) => item.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function getProjectById(id: string): Project | undefined {
  return getProjects().find((item) => item.id === id);
}

