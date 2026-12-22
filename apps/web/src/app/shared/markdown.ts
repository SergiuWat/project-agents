import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import csharp from 'highlight.js/lib/languages/csharp';
import json from 'highlight.js/lib/languages/json';
import powershell from 'highlight.js/lib/languages/powershell';
import scss from 'highlight.js/lib/languages/scss';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import { Marked, Tokens } from 'marked';
import { markedHighlight } from 'marked-highlight';
import { slugFromFile } from '../core/docs.service';

// Only the languages used in docs/ are registered, to keep the docs chunk small.
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('csharp', csharp);
hljs.registerLanguage('json', json);
hljs.registerLanguage('powershell', powershell);
hljs.registerLanguage('scss', scss);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('xml', xml);

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const marked = new Marked(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      if (lang && hljs.getLanguage(lang)) return hljs.highlight(code, { language: lang }).value;
      // Mermaid source stays raw; the code renderer below escapes it.
      return lang === 'mermaid' ? code : escapeHtml(code);
    },
  }),
  {
    gfm: true,
    renderer: {
      code({ text, lang }: Tokens.Code) {
        // Rendered to SVG later by MarkdownView (mermaid is loaded lazily).
        if (lang === 'mermaid') return `<pre class="mermaid">${escapeHtml(text)}</pre>`;
        return false;
      },
      link({ href, title, tokens }: Tokens.Link) {
        const text = this.parser.parseInline(tokens);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        if (/^https?:\/\//.test(href)) {
          return `<a href="${escapeHtml(href)}"${titleAttr} target="_blank" rel="noopener">${text}</a>`;
        }
        // Links between docs are written as `./other.md` so they also work on GitHub; map them to app routes.
        const doc = /^(?:\.\/)?([\w.-]+\.md)(#.*)?$/i.exec(href);
        const target = doc ? `/docs/${slugFromFile(doc[1])}${doc[2] ?? ''}` : href;
        return `<a href="${escapeHtml(target)}"${titleAttr}>${text}</a>`;
      },
    },
  },
);

export function renderMarkdown(markdown: string): string {
  return marked.parse(markdown, { async: false });
}
