export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface TaskNode {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "done";
  tags: string[]; // tag IDs
  children: TaskNode[];
  parentId: string | null;
  projectId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectNode {
  id: string;
  name: string;
  description: string;
  tags: string[]; // tag IDs
  children: ProjectNode[];
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AppState {
  projects: ProjectNode[];
  tasks: TaskNode[];
  tags: Tag[];
}
