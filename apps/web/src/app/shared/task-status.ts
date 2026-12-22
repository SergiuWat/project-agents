import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AgentTaskStatus } from '../core/models';
import { TASK_STATUS } from './labels';

@Component({
  selector: 'app-task-status',
  imports: [MatIconModule],
  template: `
    <span class="chip" [class]="'status-' + status().toLowerCase()">
      <mat-icon inline>{{ info().icon }}</mat-icon>{{ info().label }}
    </span>
  `,
  styles: `
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 10px;
      border-radius: 999px;
      font: var(--mat-sys-label-medium);
      white-space: nowrap;
    }
  `,
})
export class TaskStatus {
  readonly status = input.required<AgentTaskStatus>();
  protected readonly info = computed(() => TASK_STATUS[this.status()]);
}
