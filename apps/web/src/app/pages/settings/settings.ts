import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LiveService } from '../../core/live.service';
import { ProviderStatus } from '../../core/models';

@Component({
  selector: 'app-settings',
  imports: [MatButtonModule, MatCardModule, MatChipsModule, MatIconModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings implements OnInit {
  private readonly api = inject(ApiService);
  protected readonly live = inject(LiveService);
  protected readonly providers = signal<ProviderStatus[]>([]);
  protected readonly loading = signal(false);

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    try {
      this.providers.set(await firstValueFrom(this.api.getProviders()));
    } catch {
      this.providers.set([]);
    } finally {
      this.loading.set(false);
    }
  }

  protected secretCommand(key: string): string {
    return `dotnet user-secrets set "${key}" "<cheia-ta>" --project src/Gateway`;
  }
}
