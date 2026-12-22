import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-chat',
  imports: [MatCardModule, MatIconModule, RouterLink],
  template: `
    <h1 class="page-title">Orchestrator</h1>
    <p class="page-subtitle">Aici vei vorbi cu orchestratorul, prin text sau microfon.</p>

    <mat-card appearance="outlined" class="placeholder">
      <mat-icon class="big">mic</mat-icon>
      <h2>În curând</h2>
      <p class="muted">
        Următorul pas: chat text cu orchestratorul (model local prin Ollama), apoi voce
        (speech-to-text local cu Whisper). Orchestratorul va crea taskuri pe care le vezi în
        <a routerLink="/tasks">Taskuri</a> și pe <a routerLink="/dashboard">Dashboard</a>.
      </p>
    </mat-card>
  `,
  styles: `
    .placeholder {
      display: grid;
      justify-items: center;
      text-align: center;
      padding: 48px 24px;
      gap: 8px;
    }
    .big {
      font-size: 56px;
      width: 56px;
      height: 56px;
      color: var(--mat-sys-primary);
    }
    h2 {
      margin: 0;
      font: var(--mat-sys-title-large);
    }
    p {
      max-width: 560px;
    }
  `,
})
export class Chat {}
