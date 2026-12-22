import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

/** Docs are the Markdown files from the repo's docs/ folder, served by the Gateway at /docs-content. */
const DOCS_BASE = '/docs-content';

export interface DocPage {
  slug: string;
  title: string;
  icon: string;
  file: string;
}

export interface DocCategory {
  name: string;
  pages: DocPage[];
}

interface IndexEntry {
  name: string;
  pages: Omit<DocPage, 'slug'>[];
}

/** `SETUP.md` → `setup`. Also used to turn links between docs into app routes. */
export function slugFromFile(file: string): string {
  return file.replace(/\.md$/i, '').toLowerCase();
}

@Injectable({ providedIn: 'root' })
export class DocsService {
  private readonly http = inject(HttpClient);

  getIndex(): Observable<DocCategory[]> {
    return this.http.get<IndexEntry[]>(`${DOCS_BASE}/index.json`).pipe(
      map((categories) =>
        categories.map((c) => ({
          name: c.name,
          pages: c.pages.map((p) => ({ ...p, slug: slugFromFile(p.file) })),
        })),
      ),
    );
  }

  getPage(file: string): Observable<string> {
    return this.http.get(`${DOCS_BASE}/${file}`, { responseType: 'text' });
  }
}
