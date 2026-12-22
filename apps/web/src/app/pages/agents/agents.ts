import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { LiveService } from '../../core/live.service';
import { AgentStateBadge } from '../../shared/agent-state';

@Component({
  selector: 'app-agents',
  imports: [MatCardModule, MatChipsModule, MatIconModule, RouterLink, AgentStateBadge],
  template: `
    <h1 class="page-title">Agenți</h1>
    <p class="page-subtitle">
      Toți agenții, pe categorii. Se definesc în folderul <code>agents/</code> — modificările apar imediat.
    </p>

    @for (category of live.categories(); track category.id) {
      <h2 class="section-title category-title">
        <mat-icon>{{ category.icon }}</mat-icon>{{ category.name }}
      </h2>
      <p class="muted">{{ category.description }}</p>
      <div class="grid">
        @for (agent of category.agents; track agent.id) {
          <a class="card-link" [routerLink]="['/agents', agent.id]">
            <mat-card appearance="outlined" class="agent" [class.disabled]="!agent.enabled">
              <mat-card-header>
                <mat-card-title>{{ agent.name }}</mat-card-title>
                <mat-card-subtitle>{{ agent.id }}</mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <p>{{ agent.description }}</p>
                <mat-chip-set>
                  <mat-chip disableRipple>{{ agent.provider }} · {{ agent.model }}</mat-chip>
                  <mat-chip disableRipple>{{ agent.skills.length }} skill-uri</mat-chip>
                </mat-chip-set>
              </mat-card-content>
              <mat-card-footer class="footer">
                <app-agent-state [state]="agent.state" />
              </mat-card-footer>
            </mat-card>
          </a>
        }
      </div>
    }
  `,
  styles: `
    .category-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;
    }
    .card-link {
      color: inherit;
      text-decoration: none;
    }
    .agent {
      height: 100%;
      transition: background 0.15s;
      &:hover {
        background: var(--mat-sys-surface-container-high);
      }
      &.disabled {
        opacity: 0.65;
      }
    }
    .footer {
      padding: 0 16px 16px;
    }
  `,
})
export class Agents {
  protected readonly live = inject(LiveService);
}
