import fs from 'node:fs';
import path from 'node:path';
import { notFound } from 'next/navigation';
import { marked } from 'marked';

const SECTIONS = [
  'account',
  'admin',
  'api',
  'bugs',
  'get-started',
  'my',
  'notifications',
  'reports',
  'search',
];

function findDocsDir(): string | null {
  let dir = process.cwd();
  for (let i = 0; i < 8; i += 1) {
    const candidate = path.join(dir, 'docs', 'user');
    if (fs.existsSync(candidate)) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function routeFor(relFilePath: string): string {
  const rel = relFilePath.replace(/\.md$/, '');
  let route = '/docs/' + rel.split(path.sep).join('/');
  if (route.endsWith('/index')) route = route.slice(0, -'/index'.length);
  return route === '/docs' || route === '' ? '/docs' : route;
}

export function rewriteLinks(html: string, baseDir: string, docsDir: string): string {
  const docsDirReal = fs.realpathSync(docsDir);
  return html.replace(
    /<a\s+href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/gi,
    (match, href: string, attrs: string, label: string) => {
      if (/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(href)) return match;
      const m = href.match(/^([^?#]*)([?#].*)?$/);
      const pathPart = m ? m[1] : href;
      const rest = (m && m[2]) || '';
      if (!pathPart.endsWith('.md')) return match;
      const resolved = path.resolve(baseDir, pathPart);
      if (resolved !== docsDir && !resolved.startsWith(docsDir + path.sep)) {
        return `<span title="${pathPart}">${label}</span>`;
      }
      try {
        const canon = fs.realpathSync(resolved);
        if (canon !== docsDirReal && !canon.startsWith(docsDirReal + path.sep)) {
          return `<span title="${pathPart}">${label}</span>`;
        }
      } catch {
        // target missing on disk: keep lexical treatment
      }
      const rel = path.relative(docsDirReal, resolved);
      const route = routeFor(rel);
      return `<a href="${route}${rest}"${attrs}>${label}</a>`;
    },
  );
}

function renderMarkdown(src: string, baseDir: string, docsDir: string): string {
  const html = marked.parse(src, { async: false });
  return rewriteLinks(html, baseDir, docsDir);
}

function sectionPages(sectionDir: string, docsDir: string) {
  return fs
    .readdirSync(sectionDir)
    .filter((f) => f.endsWith('.md') && f !== 'index.md')
    .sort()
    .map((f) => {
      const rel = path.relative(docsDir, path.join(sectionDir, f));
      return { file: f, route: routeFor(rel) };
    });
}

function canonicalDocsTarget(file: string, docsDir: string): string | null {
  let canon: string;
  try {
    canon = fs.realpathSync(file);
  } catch {
    return null;
  }
  const docsDirReal = fs.realpathSync(docsDir);
  if (canon !== docsDirReal && !canon.startsWith(docsDirReal + path.sep)) return null;
  try {
    if (!fs.statSync(canon).isFile()) return null;
  } catch {
    return null;
  }
  return canon;
}

export default async function DocsPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  const docsDir = findDocsDir();
  if (!docsDir) notFound();

  const segments = slug ?? [];
  if (segments.some((s) => s === '..' || s === '.' || s.includes('/') || s.includes('\\'))) {
    notFound();
  }

  let content: string;
  let title: string;

  if (segments.length === 0) {
    const file = path.join(docsDir, 'index.md');
    const canon = canonicalDocsTarget(file, docsDir);
    if (!canon) notFound();
    content = renderMarkdown(fs.readFileSync(canon, 'utf8'), docsDir, docsDir);
    title = 'Typezilla documentation';
  } else if (segments.length === 1 && !segments[0].endsWith('.md')) {
    const sectionDir = path.join(docsDir, segments[0]);
    if (!fs.existsSync(sectionDir) || !fs.statSync(sectionDir).isDirectory()) notFound();
    const indexFile = path.join(sectionDir, 'index.md');
    if (fs.existsSync(indexFile)) {
      const canon = canonicalDocsTarget(indexFile, docsDir);
      if (!canon) notFound();
      content = renderMarkdown(fs.readFileSync(canon, 'utf8'), path.dirname(canon), docsDir);
    } else {
      // Section without an index page: render a listing of its pages.
      const pages = sectionPages(sectionDir, docsDir);
      content = `<h1>${segments[0]}</h1>\n<ul>\n${pages
        .map((p) => `<li><a href="${p.route}">${p.file.replace(/\.md$/, '')}</a></li>`)
        .join('\n')}\n</ul>`;
    }
    title = segments[0];
  } else {
    const resolved = path.resolve(docsDir, ...segments) + '.md';
    const canon = canonicalDocsTarget(resolved, docsDir);
    if (!canon) notFound();
    // baseDir used for link rewriting
    const baseDir = path.dirname(canon);
    content = renderMarkdown(fs.readFileSync(canon, 'utf8'), baseDir, docsDir);
    title = segments[segments.length - 1];
  }

  return (
    <div className="docs">
      <nav aria-label="Documentation" className="docs-sidebar">
        <a href="/docs">Documentation</a>
        {SECTIONS.map((s) => (
          <a key={s} href={`/docs/${s}`}>
            {s}
          </a>
        ))}
      </nav>
      <article className="docs-content" aria-label={title}>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: content is repo-controlled first-party markdown read from docs/user/ (never user input; slug traversal is guarded), rendered through marked */}
        <div className="docs-body" dangerouslySetInnerHTML={{ __html: content }} />
      </article>
    </div>
  );
}
