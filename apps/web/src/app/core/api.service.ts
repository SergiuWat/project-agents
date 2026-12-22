import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AgentTask,
  CatalogResponse,
  CreateTaskRequest,
  ProviderStatus,
  UpdateTaskRequest,
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  getCatalog(): Observable<CatalogResponse> {
    return this.http.get<CatalogResponse>('/api/categories');
  }

  getProviders(): Observable<ProviderStatus[]> {
    return this.http.get<ProviderStatus[]>('/api/providers');
  }

  getTasks(): Observable<AgentTask[]> {
    return this.http.get<AgentTask[]>('/api/tasks');
  }

  createTask(request: CreateTaskRequest): Observable<AgentTask> {
    return this.http.post<AgentTask>('/api/tasks', request);
  }

  updateTask(id: string, request: UpdateTaskRequest): Observable<AgentTask> {
    return this.http.patch<AgentTask>(`/api/tasks/${id}`, request);
  }
}
