"use client";

import { createContext, useContext } from "react";
import { AppState, ProjectNode, TaskNode, Tag } from "./types";
import { v4 as uuidv4 } from "uuid";

const STORAGE_KEY = "riptask_data";

const DEFAULT_STATE: AppState = {
  projects: [],
  tasks: [],
  tags: [],
};

export function loadState(): AppState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ---- Tag helpers ----

export function createTag(name: string, color: string): Tag {
  return { id: uuidv4(), name, color };
}

// ---- Project helpers ----

export function createProject(
  name: string,
  description: string,
  parentId: string | null = null
): ProjectNode {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    name,
    description,
    tags: [],
    children: [],
    parentId,
    createdAt: now,
    updatedAt: now,
  };
}

export function addProjectToTree(
  projects: ProjectNode[],
  project: ProjectNode,
  parentId: string | null
): ProjectNode[] {
  if (!parentId) return [...projects, project];
  return projects.map((p) => {
    if (p.id === parentId) {
      return { ...p, children: [...p.children, project] };
    }
    return { ...p, children: addProjectToTree(p.children, project, parentId) };
  });
}

export function updateProjectInTree(
  projects: ProjectNode[],
  id: string,
  updates: Partial<ProjectNode>
): ProjectNode[] {
  return projects.map((p) => {
    if (p.id === id) {
      return { ...p, ...updates, updatedAt: new Date().toISOString() };
    }
    return { ...p, children: updateProjectInTree(p.children, id, updates) };
  });
}

export function deleteProjectFromTree(
  projects: ProjectNode[],
  id: string
): ProjectNode[] {
  return projects
    .filter((p) => p.id !== id)
    .map((p) => ({
      ...p,
      children: deleteProjectFromTree(p.children, id),
    }));
}

export function findProjectInTree(
  projects: ProjectNode[],
  id: string
): ProjectNode | null {
  for (const p of projects) {
    if (p.id === id) return p;
    const found = findProjectInTree(p.children, id);
    if (found) return found;
  }
  return null;
}

// ---- Task helpers ----

export function createTask(
  title: string,
  description: string,
  parentId: string | null = null,
  projectId: string | null = null
): TaskNode {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    title,
    description,
    status: "todo",
    tags: [],
    children: [],
    parentId,
    projectId,
    createdAt: now,
    updatedAt: now,
  };
}

export function addTaskToTree(
  tasks: TaskNode[],
  task: TaskNode,
  parentId: string | null
): TaskNode[] {
  if (!parentId) return [...tasks, task];
  return tasks.map((t) => {
    if (t.id === parentId) {
      return { ...t, children: [...t.children, task] };
    }
    return { ...t, children: addTaskToTree(t.children, task, parentId) };
  });
}

export function updateTaskInTree(
  tasks: TaskNode[],
  id: string,
  updates: Partial<TaskNode>
): TaskNode[] {
  return tasks.map((t) => {
    if (t.id === id) {
      return { ...t, ...updates, updatedAt: new Date().toISOString() };
    }
    return { ...t, children: updateTaskInTree(t.children, id, updates) };
  });
}

export function deleteTaskFromTree(
  tasks: TaskNode[],
  id: string
): TaskNode[] {
  return tasks
    .filter((t) => t.id !== id)
    .map((t) => ({
      ...t,
      children: deleteTaskFromTree(t.children, id),
    }));
}

export function findTaskInTree(
  tasks: TaskNode[],
  id: string
): TaskNode | null {
  for (const t of tasks) {
    if (t.id === id) return t;
    const found = findTaskInTree(t.children, id);
    if (found) return found;
  }
  return null;
}

// ---- Context ----

export interface AppContextType {
  state: AppState;
  setState: (state: AppState) => void;
}

export const AppContext = createContext<AppContextType>({
  state: DEFAULT_STATE,
  setState: () => {},
});

export function useAppState() {
  return useContext(AppContext);
}
