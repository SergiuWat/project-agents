import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LiveService } from './live.service';
import { AgentTask, CatalogResponse } from './models';

const catalog: CatalogResponse = {
  categories: [
    {
      id: 'webdev',
      name: 'Web',
      description: '',
      icon: 'code',
      order: 0,
      agents: [
        {
          id: 'webdev.ui',
          name: 'UI',
          description: '',
          categoryId: 'webdev',
          provider: 'ollama',
          model: 'm',
          enabled: true,
          collaborators: [],
          skills: [],
          state: 'Idle',
          currentTaskId: null,
        },
      ],
    },
  ],
  issues: [],
};

const task = (overrides: Partial<AgentTask>): AgentTask => ({
  id: 't1',
  title: 'Task',
  description: null,
  agentId: 'webdev.ui',
  status: 'Queued',
  progress: 0,
  message: null,
  createdAt: '2026-12-22T10:00:00Z',
  updatedAt: '2026-12-22T10:00:00Z',
  ...overrides,
});

describe('LiveService', () => {
  let service: LiveService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(LiveService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads catalog and tasks, exposing agents by id', async () => {
    const refresh = service.refresh();
    http.expectOne('/api/categories').flush(catalog);
    http.expectOne('/api/tasks').flush([task({})]);
    await refresh;

    expect(service.agent('webdev.ui')?.name).toBe('UI');
    expect(service.tasks().length).toBe(1);
    expect(service.error()).toBeNull();
  });

  it('reports a helpful error when the Gateway is unreachable', async () => {
    const refresh = service.refresh();
    http.expectOne('/api/categories').error(new ProgressEvent('error'));
    http.match('/api/tasks').forEach((r) => r.error(new ProgressEvent('error')));
    await refresh;

    expect(service.error()).toContain('Gateway');
  });

  it('applies task updates immediately and ignores stale copies', async () => {
    const update = service.updateTask('t1', { status: 'Running' });
    http
      .expectOne({ method: 'PATCH', url: '/api/tasks/t1' })
      .flush(task({ status: 'Running', updatedAt: '2026-12-22T10:05:00Z' }));
    await update;
    http.expectOne('/api/categories').flush(catalog);

    expect(service.tasks()[0].status).toBe('Running');

    // A late SignalR event carrying an older snapshot must not roll the state back.
    (service as unknown as { upsertTask(t: AgentTask): void }).upsertTask(task({ status: 'Queued' }));
    expect(service.tasks()[0].status).toBe('Running');
  });
});
