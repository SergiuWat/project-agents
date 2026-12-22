import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';
import { HubConnection, HubConnectionBuilder, HubConnectionState, LogLevel } from '@microsoft/signalr';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './api.service';
import { AgentInfo, AgentTask, CatalogResponse, CreateTaskRequest, UpdateTaskRequest } from './models';

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';

/**
 * Single source of live state for the UI: the agent catalog and tasks, loaded over REST
 * and kept current through SignalR events from /hubs/agents.
 */
@Injectable({ providedIn: 'root' })
export class LiveService implements OnDestroy {
  private readonly api = inject(ApiService);
  private hub?: HubConnection;

  readonly connection = signal<ConnectionStatus>('disconnected');
  readonly catalog = signal<CatalogResponse | null>(null);
  readonly tasks = signal<AgentTask[]>([]);
  readonly error = signal<string | null>(null);

  readonly categories = computed(() => this.catalog()?.categories ?? []);
  readonly issues = computed(() => this.catalog()?.issues ?? []);
  readonly agents = computed(() => this.categories().flatMap((c) => c.agents));
  readonly agentsById = computed(() => new Map(this.agents().map((a) => [a.id, a])));
  readonly tasksById = computed(() => new Map(this.tasks().map((t) => [t.id, t])));

  async start(): Promise<void> {
    if (this.hub) return;
    this.hub = new HubConnectionBuilder()
      .withUrl('/hubs/agents')
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build();

    this.hub.on('taskCreated', (task: AgentTask) => this.upsertTask(task));
    this.hub.on('taskUpdated', (task: AgentTask) => this.upsertTask(task));
    this.hub.onreconnecting(() => this.connection.set('reconnecting'));
    this.hub.onreconnected(() => {
      this.connection.set('connected');
      void this.refresh();
    });
    this.hub.onclose(() => this.connection.set('disconnected'));

    await this.refresh();
    this.connection.set('connecting');
    try {
      await this.hub.start();
      this.connection.set('connected');
    } catch {
      this.connection.set('disconnected');
    }
  }

  async refresh(): Promise<void> {
    try {
      const [catalog, tasks] = await Promise.all([
        firstValueFrom(this.api.getCatalog()),
        firstValueFrom(this.api.getTasks()),
      ]);
      this.catalog.set(catalog);
      this.tasks.set(tasks);
      this.error.set(null);
    } catch {
      this.error.set('Nu mă pot conecta la Gateway. Rulează `dotnet run --project src/Gateway`.');
    }
  }

  async createTask(request: CreateTaskRequest): Promise<AgentTask> {
    const task = await firstValueFrom(this.api.createTask(request));
    this.upsertTask(task);
    return task;
  }

  async updateTask(id: string, request: UpdateTaskRequest): Promise<AgentTask> {
    const task = await firstValueFrom(this.api.updateTask(id, request));
    this.upsertTask(task);
    return task;
  }

  agent(id: string | null | undefined): AgentInfo | undefined {
    return id ? this.agentsById().get(id) : undefined;
  }

  private upsertTask(task: AgentTask): void {
    // Both the REST response and the SignalR event deliver the same task; keep whichever is newer.
    const existing = this.tasksById().get(task.id);
    if (existing && existing.updatedAt > task.updatedAt) return;

    this.tasks.update((tasks) => {
      const others = tasks.filter((t) => t.id !== task.id);
      return [task, ...others].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    });
    // Agent state (Idle/Busy) is derived server-side from tasks, so refresh the catalog.
    void firstValueFrom(this.api.getCatalog())
      .then((c) => this.catalog.set(c))
      .catch(() => undefined);
  }

  ngOnDestroy(): void {
    if (this.hub?.state !== HubConnectionState.Disconnected) void this.hub?.stop();
  }
}
