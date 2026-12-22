import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { LiveService } from '../../core/live.service';
import { AgentTask, UpdateTaskRequest } from '../../core/models';
import { TaskStatus } from '../../shared/task-status';

@Component({
  selector: 'app-tasks',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTooltipModule,
    RouterLink,
    DatePipe,
    TaskStatus,
  ],
  templateUrl: './tasks.html',
  styleUrl: './tasks.scss',
})
export class Tasks {
  protected readonly live = inject(LiveService);
  protected readonly enabledAgents = computed(() => this.live.agents().filter((a) => a.enabled));
  protected readonly submitError = signal<string | null>(null);
  protected readonly submitting = signal(false);
  protected readonly Math = Math;

  protected readonly form = inject(FormBuilder).nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    description: [''],
    agentId: [''],
  });

  protected async create(): Promise<void> {
    if (this.form.invalid) return;
    const { title, description, agentId } = this.form.getRawValue();
    this.submitting.set(true);
    this.submitError.set(null);
    try {
      await this.live.createTask({ title, description: description || null, agentId: agentId || null });
      this.form.reset();
    } catch (e) {
      this.submitError.set(this.describe(e));
    } finally {
      this.submitting.set(false);
    }
  }

  protected async update(task: AgentTask, request: UpdateTaskRequest): Promise<void> {
    await this.live.updateTask(task.id, request);
  }

  protected isOpen(task: AgentTask): boolean {
    return task.status === 'Queued' || task.status === 'Running';
  }

  private describe(e: unknown): string {
    if (e instanceof HttpErrorResponse && e.error?.errors) {
      return Object.values(e.error.errors as Record<string, string[]>).flat().join(' ');
    }
    return 'Taskul nu a putut fi creat.';
  }
}
