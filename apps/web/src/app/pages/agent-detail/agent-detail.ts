import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { LiveService } from '../../core/live.service';
import { AgentStateBadge } from '../../shared/agent-state';
import { TaskStatus } from '../../shared/task-status';

@Component({
  selector: 'app-agent-detail',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatListModule,
    MatProgressBarModule,
    RouterLink,
    DatePipe,
    AgentStateBadge,
    TaskStatus,
  ],
  templateUrl: './agent-detail.html',
  styleUrl: './agent-detail.scss',
})
export class AgentDetail {
  /** Bound from the `:id` route parameter. */
  readonly id = input.required<string>();

  protected readonly live = inject(LiveService);
  protected readonly agent = computed(() => this.live.agent(this.id()));
  protected readonly category = computed(() =>
    this.live.categories().find((c) => c.id === this.agent()?.categoryId),
  );
  protected readonly tasks = computed(() => this.live.tasks().filter((t) => t.agentId === this.id()));
}
