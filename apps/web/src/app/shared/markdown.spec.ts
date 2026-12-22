import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
  it('turns links between docs into app routes and opens external links in a new tab', () => {
    const html = renderMarkdown('[Setup](./SETUP.md#pornire) [Back](backend.md) [Web](https://angular.dev)');

    expect(html).toContain('href="/docs/setup#pornire"');
    expect(html).toContain('href="/docs/backend"');
    expect(html).toContain('href="https://angular.dev" target="_blank" rel="noopener"');
  });

  it('keeps mermaid source escaped in a pre.mermaid block for later rendering', () => {
    const html = renderMarkdown('```mermaid\nflowchart LR\n  A --> B["<b>x</b>"]\n```');

    expect(html).toContain('<pre class="mermaid">flowchart LR\n  A --&gt; B[&quot;&lt;b&gt;x&lt;/b&gt;&quot;]</pre>');
  });

  it('highlights known languages and escapes unknown ones', () => {
    expect(renderMarkdown('```csharp\npublic record X;\n```')).toContain('<span class="hljs-keyword">public</span>');
    expect(renderMarkdown('```text\n<script>\n```')).toContain('&lt;script&gt;');
  });
});
