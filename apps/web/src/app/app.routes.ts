import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'chat',
    title: 'Orchestrator',
    loadComponent: () => import('./pages/chat/chat').then((m) => m.Chat),
  },
  {
    path: 'agents',
    title: 'Agenți',
    loadComponent: () => import('./pages/agents/agents').then((m) => m.Agents),
  },
  {
    path: 'agents/:id',
    title: 'Agent',
    loadComponent: () => import('./pages/agent-detail/agent-detail').then((m) => m.AgentDetail),
  },
  {
    path: 'tasks',
    title: 'Taskuri',
    loadComponent: () => import('./pages/tasks/tasks').then((m) => m.Tasks),
  },
  {
    path: 'settings',
    title: 'Setări',
    loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings),
  },
  {
    path: 'docs/:slug',
    title: 'Documentație',
    loadComponent: () => import('./pages/docs/docs').then((m) => m.Docs),
  },
  {
    path: 'docs',
    title: 'Documentație',
    loadComponent: () => import('./pages/docs/docs').then((m) => m.Docs),
  },
  { path: '**', redirectTo: 'dashboard' },
];
