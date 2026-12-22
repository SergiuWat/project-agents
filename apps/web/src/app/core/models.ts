// Mirrors the Gateway OpenAPI contract (/openapi/v1.json). Keep in sync with src/Gateway/Models.

export type AgentState = 'Idle' | 'Busy' | 'Disabled';
export type AgentTaskStatus = 'Queued' | 'Running' | 'Completed' | 'Failed' | 'Cancelled';

export interface SkillInfo {
  name: string;
  description: string;
  path: string;
}

export interface AgentInfo {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  provider: string;
  model: string;
  enabled: boolean;
  collaborators: string[];
  skills: SkillInfo[];
  state: AgentState;
  currentTaskId: string | null;
}

export interface CategoryInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  order: number;
  agents: AgentInfo[];
}

export interface CatalogResponse {
  categories: CategoryInfo[];
  issues: string[];
}

export interface AgentTask {
  id: string;
  title: string;
  description: string | null;
  agentId: string | null;
  status: AgentTaskStatus;
  progress: number;
  message: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string | null;
  agentId?: string | null;
}

export interface UpdateTaskRequest {
  status?: AgentTaskStatus | null;
  progress?: number | null;
  message?: string | null;
}

export interface ProviderStatus {
  id: string;
  name: string;
  kind: 'local' | 'cloud' | string;
  baseUrl: string;
  models: string[];
  notes: string | null;
  configured: boolean;
  missingSecrets: string[];
  reachable: boolean | null;
  installedModels: string[] | null;
}
