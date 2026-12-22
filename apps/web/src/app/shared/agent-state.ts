import { Component, computed, input } from '@angular/core';
import { AgentState } from '../core/models';
import { AGENT_STATE } from './labels';

@Component({
  selector: 'app-agent-state',
  template: `<span class="dot" [class]="'state-' + state().toLowerCase()"></span>{{ label() }}`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font: var(--mat-sys-label-medium);
      color: var(--mat-sys-on-surface-variant);
    }
    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }
  `,
})
export class AgentStateBadge {
  readonly state = input.required<AgentState>();
  protected readonly label = computed(() => AGENT_STATE[this.state()].label);
}
