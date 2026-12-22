import { AgentState, AgentTaskStatus } from '../core/models';

export const TASK_STATUS: Record<AgentTaskStatus, { label: string; icon: string }> = {
  Queued: { label: 'În așteptare', icon: 'schedule' },
  Running: { label: 'În lucru', icon: 'autorenew' },
  Completed: { label: 'Finalizat', icon: 'check_circle' },
  Failed: { label: 'Eșuat', icon: 'error' },
  Cancelled: { label: 'Anulat', icon: 'cancel' },
};

export const AGENT_STATE: Record<AgentState, { label: string }> = {
  Idle: { label: 'Liber' },
  Busy: { label: 'Ocupat' },
  Disabled: { label: 'Planificat' },
};
