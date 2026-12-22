import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { DocsService } from '../../core/docs.service';
import { MarkdownView } from '../../shared/markdown-view';

@Component({
  selector: 'app-docs',
  imports: [
    MatFormFieldModule,
    MatIconModule,
    MatListModule,
    MatProgressBarModule,
    MatSelectModule,
    RouterLink,
    MarkdownView,
  ],
  templateUrl: './docs.html',
  styleUrl: './docs.scss',
})
export class Docs {
  /** Bound from the optional `:slug` route parameter; empty means "first page". */
  readonly slug = input<string>();

  private readonly docs = inject(DocsService);
  protected readonly router = inject(Router);

  protected readonly index = rxResource({ stream: () => this.docs.getIndex() });
  protected readonly categories = computed(() => (this.index.hasValue() ? this.index.value() : []));
  private readonly pages = computed(() => this.categories().flatMap((c) => c.pages));
  protected readonly page = computed(() => {
    const slug = this.slug();
    return slug ? this.pages().find((p) => p.slug === slug) : this.pages()[0];
  });

  protected readonly content = rxResource({
    params: () => this.page()?.file,
    stream: ({ params: file }) => this.docs.getPage(file),
  });
}
