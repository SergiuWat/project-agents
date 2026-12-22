import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { LiveService } from '../../core/live.service';
import { AgentStateBadge } from '../../shared/agent-state';
import { TaskStatus } from '../../shared/task-status';

@Component({
  selector: 'app-dashboard',
  imports: [MatCardModule, MatIconModule, MatProgressBarModule, RouterLink, DatePipe, AgentStateBadge, TaskStatus],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  protected readonly live = inject(LiveService);

  protected readonly stats = computed(() => {
    const agents = this.live.agents();
    const tasks = this.live.tasks();
    return [
      { icon: 'smart_toy', label: 'Agenți activi', value: agents.filter((a) => a.enabled).length, total: agents.length },
      { icon: 'bolt', label: 'Agenți ocupați', value: agents.filter((a) => a.state === 'Busy').length },
      { icon: 'pending_actions', label: 'Taskuri în lucru', value: tasks.filter((t) => t.status === 'Running' || t.status === 'Queued').length },
      { icon: 'task_alt', label: 'Taskuri finalizate', value: tasks.filter((t) => t.status === 'Completed').length },
    ];
  });

  protected readonly recentTasks = computed(() => this.live.tasks().slice(0, 8));
}
