import { Component, ElementRef, afterRenderEffect, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { renderMarkdown } from './markdown';

type Mermaid = typeof import('mermaid').default;
let mermaidPromise: Promise<Mermaid> | undefined;

/** Loads mermaid (~1 MB) only the first time a page actually contains a diagram. */
function loadMermaid(): Promise<Mermaid> {
  mermaidPromise ??= import('mermaid').then(({ default: mermaid }) => {
    const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'default', securityLevel: 'strict' });
    return mermaid;
  });
  return mermaidPromise;
}

@Component({
  selector: 'app-markdown',
  // [innerHTML] goes through Angular's sanitizer, which strips scripts and unsafe attributes.
  template: `<article class="markdown" [innerHTML]="html()" (click)="onClick($event)"></article>`,
})
export class MarkdownView {
  readonly source = input.required<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly router = inject(Router);
  protected readonly html = computed(() => renderMarkdown(this.source()));

  constructor() {
    afterRenderEffect(() => {
      this.html(); // re-run after every new page is in the DOM
      const nodes = this.host.nativeElement.querySelectorAll<HTMLElement>('pre.mermaid');
      if (nodes.length > 0) {
        void loadMermaid().then((mermaid) => mermaid.run({ nodes: Array.from(nodes), suppressErrors: true }));
      }
    });
  }

  /** Internal links (e.g. /docs/setup) navigate inside the SPA instead of reloading the page. */
  protected onClick(event: MouseEvent): void {
    const anchor = (event.target as HTMLElement).closest('a');
    const href = anchor?.getAttribute('href');
    if (!href?.startsWith('/') || anchor?.target === '_blank' || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    void this.router.navigateByUrl(href);
  }
}
