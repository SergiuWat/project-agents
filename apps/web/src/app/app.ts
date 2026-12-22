import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, OnInit, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { LiveService } from './core/live.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  protected readonly live = inject(LiveService);

  protected readonly isMobile = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 800px)')
      .pipe(map((r) => r.matches)),
    { initialValue: false },
  );

  protected readonly nav = [
    { path: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { path: '/chat', icon: 'record_voice_over', label: 'Orchestrator' },
    { path: '/agents', icon: 'smart_toy', label: 'Agenți' },
    { path: '/tasks', icon: 'task_alt', label: 'Taskuri' },
    { path: '/docs', icon: 'menu_book', label: 'Documentație' },
    { path: '/settings', icon: 'settings', label: 'Setări' },
  ];

  protected readonly connectionLabel = computed(
    () =>
      ({
        connected: 'Conectat live',
        connecting: 'Se conectează…',
        reconnecting: 'Se reconectează…',
        disconnected: 'Deconectat',
      })[this.live.connection()],
  );

  ngOnInit(): void {
    void this.live.start();
  }
}
