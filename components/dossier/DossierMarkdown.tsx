import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export interface DossierHeading {
  id: string;
  text: string;
  level: number;
}

export interface DossierMarkdownProps {
  source: string;
  figureMap?: Record<string, React.ReactNode>;
  onFigure?: (id: string) => void;
  videoUrl?: string;
  posterUrl?: string;
  className?: string;
}

interface FootnoteDef {
  id: string;
  rawText: string;
}

interface InlineContext {
  footnoteCounts: Map<string, number>;
  scrollToTarget: (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => void;
}

function stripInlineForHeadingText(raw: string): string {
  return raw
    .replace(/\[\^([A-Za-z0-9_-]+)\]/g, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\$\$([^$]+)\$\$/g, '$1')
    .replace(/\$([^$]+)\$/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/(^|[^A-Za-z0-9])_([^_]+)_([^A-Za-z0-9]|$)/g, '$1$2$3')
    .replace(/\s+#+\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugifyHeading(text: string, fallbackIndex: number): string {
  const base = text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `section-${fallbackIndex}`;
}

function allocateSlug(
  rawHeadingText: string,
  seenSlugs: Map<string, number>,
  fallbackIndex: number
): { id: string; text: string } {
  const cleanText = stripInlineForHeadingText(rawHeadingText);
  const baseSlug = slugifyHeading(cleanText, fallbackIndex);
  const count = (seenSlugs.get(baseSlug) ?? 0) + 1;
  seenSlugs.set(baseSlug, count);
  const id = count === 1 ? baseSlug : `${baseSlug}-${count}`;
  return { id, text: cleanText };
}

export function extractHeadings(source: string): DossierHeading[] {
  if (!source) return [];
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const headings: DossierHeading[] = [];
  const seenSlugs = new Map<string, number>();

  let inFence = false;
  let inMathBlock = false;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();

    if (trimmed.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    if (trimmed === '$$') {
      inMathBlock = !inMathBlock;
      continue;
    }
    if (inMathBlock) continue;

    // Single-line $$...$$ block
    if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
      continue;
    }

    const match = trimmed.match(/^(#{1,4})\s+(.+?)\s*$/);
    if (match) {
      const level = match[1].length;
      const { id, text } = allocateSlug(match[2], seenSlugs, headings.length + 1);
      headings.push({ id, text, level });
    }
  }

  return headings;
}

function sanitizeHref(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

function renderKatexHtml(expr: string, displayMode: boolean): string {
  return katex.renderToString(expr.trim(), {
    displayMode,
    throwOnError: false,
    strict: false,
  });
}

function findUnescapedChar(text: string, ch: string, start: number): number {
  for (let i = start; i < text.length; i++) {
    if (text[i] === '\\') {
      i++;
      continue;
    }
    if (text[i] === ch) return i;
  }
  return -1;
}

function findInlineMathEnd(text: string, startAfterDollar: number): number {
  for (let i = startAfterDollar; i < text.length; i++) {
    if (text[i] === '\\') {
      i++;
      continue;
    }
    if (text[i] === '\n') return -1;
    if (text[i] === '$') {
      // Avoid closing $$ as inline $
      if (text[i + 1] === '$') continue;
      // Closing $ must not be preceded by whitespace and not followed by a digit
      const prev = text[i - 1] ?? '';
      const next = text[i + 1] ?? '';
      if (!/\s/.test(prev) && !/\d/.test(next)) {
        return i;
      }
    }
  }
  return -1;
}

function findClosingDelimiter(text: string, delimiter: '**' | '__' | '*', start: number): number {
  const len = delimiter.length;
  for (let i = start; i <= text.length - len; i++) {
    if (text[i] === '\\') {
      i++;
      continue;
    }
    if (text[i] === '`') {
      const codeEnd = findUnescapedChar(text, '`', i + 1);
      if (codeEnd !== -1) {
        i = codeEnd;
        continue;
      }
    }
    if (text[i] === '$' && text[i + 1] !== '$' && !/\s/.test(text[i + 1] ?? '')) {
      const mathEnd = findInlineMathEnd(text, i + 1);
      if (mathEnd !== -1) {
        i = mathEnd;
        continue;
      }
    }
    if (text.startsWith(delimiter, i)) {
      const prev = text[i - 1] ?? '';
      if (i > start && !/\s/.test(prev)) {
        // For single '*', make sure it's not part of '**'
        if (delimiter === '*' && text[i + 1] === '*') {
          i++;
          continue;
        }
        return i;
      }
    }
  }
  return -1;
}

function parseInline(text: string, ctx: InlineContext, keyPrefix = 'in'): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let buffer = '';
  let i = 0;
  let tokenIdx = 0;

  const flushBuffer = () => {
    if (buffer) {
      nodes.push(buffer);
      buffer = '';
    }
  };

  while (i < text.length) {
    const ch = text[i];

    // 1. Backslash escapes
    if (ch === '\\' && i + 1 < text.length && /[\\`*_{}[\]()#+\-.!$|]/.test(text[i + 1])) {
      buffer += text[i + 1];
      i += 2;
      continue;
    }

    // 2. Inline code `...`
    if (ch === '`') {
      const end = findUnescapedChar(text, '`', i + 1);
      if (end !== -1) {
        flushBuffer();
        const codeContent = text.slice(i + 1, end);
        nodes.push(
          <code
            key={`${keyPrefix}-code-${tokenIdx++}`}
            className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 font-mono text-[0.875em] border border-slate-700/70"
          >
            {codeContent}
          </code>
        );
        i = end + 1;
        continue;
      }
    }

    // 3. Inline display/math $$...$$ (e.g. inside table cells or paragraphs)
    if (ch === '$' && text[i + 1] === '$') {
      const end = text.indexOf('$$', i + 2);
      if (end !== -1 && end > i + 2) {
        flushBuffer();
        const expr = text.slice(i + 2, end);
        const html = renderKatexHtml(expr, false);
        nodes.push(
          <span
            key={`${keyPrefix}-dmath-${tokenIdx++}`}
            className="katex-inline-wrap inline-block align-middle"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
        i = end + 2;
        continue;
      }
    }

    // 4. Inline math $...$
    if (ch === '$' && !/\s/.test(text[i + 1] ?? '')) {
      const end = findInlineMathEnd(text, i + 1);
      if (end !== -1 && end > i + 1) {
        flushBuffer();
        const expr = text.slice(i + 1, end);
        const html = renderKatexHtml(expr, false);
        nodes.push(
          <span
            key={`${keyPrefix}-math-${tokenIdx++}`}
            className="katex-inline-wrap"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
        i = end + 1;
        continue;
      }
    }

    // 5. Footnote marker [^id]
    if (ch === '[' && text[i + 1] === '^') {
      const fnMatch = text.slice(i).match(/^\[\^([A-Za-z0-9_-]+)\](?!:)/);
      if (fnMatch) {
        flushBuffer();
        const fnId = fnMatch[1];
        const occurrence = (ctx.footnoteCounts.get(fnId) ?? 0) + 1;
        ctx.footnoteCounts.set(fnId, occurrence);
        const markerId = occurrence === 1 ? `fnref-${fnId}` : `fnref-${fnId}-${occurrence}`;
        const targetId = `ref-${fnId}`;
        nodes.push(
          <sup key={`${keyPrefix}-fn-${tokenIdx++}`} id={markerId} className="ml-0.5 align-super text-[0.72em] font-mono">
            <a
              href={`#${targetId}`}
              onClick={(e) => ctx.scrollToTarget(e, targetId)}
              aria-label={`Reference ${fnId}`}
              className="inline-flex items-center px-1 py-0.5 rounded text-slate-100 bg-slate-800 hover:bg-red-600 border border-slate-700 hover:border-red-600 transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              [{fnId}]
            </a>
          </sup>
        );
        i += fnMatch[0].length;
        continue;
      }
    }

    // 6. Markdown link [label](url)
    if (ch === '[' && text[i + 1] !== '[') {
      const linkMatch = text.slice(i).match(/^\[([^\]]+)\]\(([^)\s]+(?:\s+"[^"]*")?)\)/);
      if (linkMatch) {
        const label = linkMatch[1];
        const rawHref = linkMatch[2].replace(/\s+"[^"]*"$/, '');
        const safeHref = sanitizeHref(rawHref);
        if (safeHref) {
          flushBuffer();
          nodes.push(
            <a
              key={`${keyPrefix}-a-${tokenIdx++}`}
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-100 underline decoration-red-600 decoration-2 underline-offset-4 hover:text-white hover:decoration-red-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded-sm"
            >
              {parseInline(label, ctx, `${keyPrefix}-a-${tokenIdx}`)}
            </a>
          );
          i += linkMatch[0].length;
          continue;
        }
      }
    }

    // 7. Bold **...** or __...__
    if ((ch === '*' && text[i + 1] === '*') || (ch === '_' && text[i + 1] === '_')) {
      const delim = ch === '*' ? '**' : '__';
      if (!/\s/.test(text[i + 2] ?? '')) {
        const end = findClosingDelimiter(text, delim, i + 2);
        if (end !== -1) {
          flushBuffer();
          const inner = text.slice(i + 2, end);
          nodes.push(
            <strong key={`${keyPrefix}-b-${tokenIdx++}`} className="font-semibold text-slate-100">
              {parseInline(inner, ctx, `${keyPrefix}-b-${tokenIdx}`)}
            </strong>
          );
          i = end + 2;
          continue;
        }
      }
    }

    // 8. Italic *...* or _..._
    if (ch === '*' && text[i + 1] !== '*' && !/\s/.test(text[i + 1] ?? '')) {
      const end = findClosingDelimiter(text, '*', i + 1);
      if (end !== -1) {
        flushBuffer();
        const inner = text.slice(i + 1, end);
        nodes.push(
          <em key={`${keyPrefix}-i-${tokenIdx++}`} className="italic text-slate-200">
            {parseInline(inner, ctx, `${keyPrefix}-i-${tokenIdx}`)}
          </em>
        );
        i = end + 1;
        continue;
      }
    }

    if (
      ch === '_' &&
      text[i + 1] !== '_' &&
      !/\s/.test(text[i + 1] ?? '') &&
      !/[A-Za-z0-9]/.test(text[i - 1] ?? '')
    ) {
      let end = -1;
      for (let j = i + 1; j < text.length; j++) {
        if (text[j] === '\\') {
          j++;
          continue;
        }
        if (
          text[j] === '_' &&
          text[j + 1] !== '_' &&
          !/\s/.test(text[j - 1] ?? '') &&
          !/[A-Za-z0-9]/.test(text[j + 1] ?? '')
        ) {
          end = j;
          break;
        }
      }
      if (end !== -1) {
        flushBuffer();
        const inner = text.slice(i + 1, end);
        nodes.push(
          <em key={`${keyPrefix}-iu-${tokenIdx++}`} className="italic text-slate-200">
            {parseInline(inner, ctx, `${keyPrefix}-iu-${tokenIdx}`)}
          </em>
        );
        i = end + 1;
        continue;
      }
    }

    buffer += ch;
    i++;
  }

  flushBuffer();
  return nodes;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim();
  const inner = trimmed.startsWith('|') ? trimmed.slice(1) : trimmed;
  const normalized = inner.endsWith('|') && !inner.endsWith('\\|') ? inner.slice(0, -1) : inner;

  const cells: string[] = [];
  let current = '';
  let inCode = false;
  let inMath = false;

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (ch === '\\' && i + 1 < normalized.length) {
      current += ch + normalized[i + 1];
      i++;
      continue;
    }
    if (ch === '`') {
      inCode = !inCode;
      current += ch;
      continue;
    }
    if (!inCode && ch === '$') {
      if (normalized[i + 1] === '$') {
        inMath = !inMath;
        current += '$$';
        i++;
        continue;
      }
      inMath = !inMath;
      current += ch;
      continue;
    }
    if (!inCode && !inMath && ch === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const stripped = trimmed.replace(/^\|/, '').replace(/\|$/, '');
  const parts = stripped.split('|');
  return parts.length > 0 && parts.every((p) => /^\s*:?-{2,}:?\s*$/.test(p));
}

function parseTableAlignments(separatorLine: string): Array<'left' | 'center' | 'right'> {
  const stripped = separatorLine.trim().replace(/^\|/, '').replace(/\|$/, '');
  return stripped.split('|').map((col) => {
    const t = col.trim();
    const left = t.startsWith(':');
    const right = t.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    return 'left';
  });
}

interface ListEntry {
  text: string;
  children: { ordered: boolean; items: string[] }[];
}

function parseListLine(line: string): { indent: number; ordered: boolean; text: string } | null {
  const match = line.match(/^([ \t]*)(?:([-*])|(\d+)\.)\s+(.+)$/);
  if (!match) return null;
  const indent = match[1].replace(/\t/g, '  ').length;
  const ordered = Boolean(match[3]);
  return { indent, ordered, text: match[4] };
}

function isBlockStarter(line: string, nextLine?: string): boolean {
  const t = line.trim();
  if (!t) return true;
  if (/^#{1,4}\s+/.test(t)) return true;
  if (t.startsWith('```')) return true;
  if (t === '$$' || (t.startsWith('$$') && t.endsWith('$$') && t.length > 4)) return true;
  if (/^([-*_])(?:\s*\1){2,}\s*$/.test(t)) return true;
  if (t.startsWith('>')) return true;
  if (t === '[VIDEO_PLAYER]') return true;
  if (/^\[\[figure:([A-Za-z0-9_.:-]+)\]\]$/.test(t)) return true;
  if (/^\[\^([A-Za-z0-9_-]+)\]:/.test(t)) return true;
  if (parseListLine(line) !== null) return true;
  if (t.startsWith('|') && nextLine && isTableSeparatorLine(nextLine)) return true;
  return false;
}

export const DossierMarkdown: React.FC<DossierMarkdownProps> = ({
  source,
  figureMap,
  onFigure,
  videoUrl,
  posterUrl,
  className = '',
}) => {
  const scrollToTarget = React.useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
      const target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
      if (target instanceof HTMLElement) {
        target.focus({ preventScroll: true });
      }
    },
    []
  );

  const rendered = React.useMemo(() => {
    if (!source) return { blocks: null, footnotes: [] as FootnoteDef[] };

    const lines = source.replace(/\r\n?/g, '\n').split('\n');
    const seenSlugs = new Map<string, number>();
    const footnoteCounts = new Map<string, number>();
    const ctx: InlineContext = { footnoteCounts, scrollToTarget };

    // Extract footnote definitions [^id]: text (ignoring fenced code / math blocks)
    const footnoteDefs: FootnoteDef[] = [];
    const footnoteMap = new Map<string, FootnoteDef>();
    const bodyLines: string[] = [];

    {
      let inFence = false;
      let inMath = false;
      for (let idx = 0; idx < lines.length; idx++) {
        const line = lines[idx];
        const trimmed = line.trim();
        if (trimmed.startsWith('```')) {
          inFence = !inFence;
          bodyLines.push(line);
          continue;
        }
        if (inFence) {
          bodyLines.push(line);
          continue;
        }
        if (trimmed === '$$') {
          inMath = !inMath;
          bodyLines.push(line);
          continue;
        }
        if (inMath) {
          bodyLines.push(line);
          continue;
        }

        const defMatch = line.match(/^\[\^([A-Za-z0-9_-]+)\]:\s*(.*)$/);
        if (defMatch) {
          const id = defMatch[1];
          const parts = [defMatch[2].trim()];
          while (idx + 1 < lines.length && /^(?:  +|\t)\S/.test(lines[idx + 1])) {
            idx++;
            parts.push(lines[idx].trim());
          }
          const rawText = parts.filter(Boolean).join(' ');
          if (!footnoteMap.has(id)) {
            const entry = { id, rawText };
            footnoteMap.set(id, entry);
            footnoteDefs.push(entry);
          }
          continue;
        }

        bodyLines.push(line);
      }
    }

    const elements: React.ReactNode[] = [];
    let i = 0;
    let headingCount = 0;

    while (i < bodyLines.length) {
      const line = bodyLines[i];
      const trimmed = line.trim();

      // Blank line
      if (!trimmed) {
        i++;
        continue;
      }

      // Fenced code block ```
      if (trimmed.startsWith('```')) {
        const lang = trimmed.slice(3).trim() || 'snippet';
        const codeLines: string[] = [];
        i++;
        while (i < bodyLines.length && !bodyLines[i].trim().startsWith('```')) {
          codeLines.push(bodyLines[i]);
          i++;
        }
        if (i < bodyLines.length) i++;
        elements.push(
          <div
            key={`pre-${i}`}
            className="code-block-container bg-[#0f172a] rounded-lg my-6 border border-slate-700 shadow-xl overflow-hidden relative"
          >
            <div className="flex items-center px-4 py-2 bg-slate-800/80 border-b border-slate-700/50 gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              <span className="ml-2 text-xs text-slate-400 font-mono">{lang}</span>
            </div>
            <pre className="p-4 overflow-x-auto">
              <code className="text-sm text-slate-200 font-mono leading-relaxed">
                {codeLines.join('\n')}
              </code>
            </pre>
          </div>
        );
        continue;
      }

      // Block math $$...$$ (single-line or multi-line)
      if (trimmed === '$$') {
        const mathLines: string[] = [];
        const startIdx = i;
        i++;
        while (i < bodyLines.length && bodyLines[i].trim() !== '$$') {
          mathLines.push(bodyLines[i]);
          i++;
        }
        if (i < bodyLines.length) i++;
        const html = renderKatexHtml(mathLines.join('\n'), true);
        elements.push(
          <div
            key={`math-blk-${startIdx}`}
            className="my-6 overflow-x-auto py-3 px-4 rounded-lg bg-slate-900/50 border border-slate-800 text-center text-slate-100"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
        continue;
      }

      if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
        const expr = trimmed.slice(2, -2);
        const html = renderKatexHtml(expr, true);
        elements.push(
          <div
            key={`math-line-${i}`}
            className="my-6 overflow-x-auto py-3 px-4 rounded-lg bg-slate-900/50 border border-slate-800 text-center text-slate-100"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
        i++;
        continue;
      }

      // Headings # to ####
      const headingMatch = trimmed.match(/^(#{1,4})\s+(.+?)\s*$/);
      if (headingMatch) {
        headingCount++;
        const level = headingMatch[1].length;
        const rawHeading = headingMatch[2].replace(/\s+#+\s*$/, '');
        const { id } = allocateSlug(rawHeading, seenSlugs, headingCount);
        const headingContent = parseInline(rawHeading, ctx, `h-${i}`);

        if (level === 1) {
          elements.push(
            <h1
              key={`h1-${i}`}
              id={id}
              tabIndex={-1}
              className="scroll-mt-24 text-3xl sm:text-4xl font-bold text-white mt-8 mb-4 tracking-tight leading-tight"
            >
              {headingContent}
            </h1>
          );
        } else if (level === 2) {
          elements.push(
            <h2
              key={`h2-${i}`}
              id={id}
              tabIndex={-1}
              className="scroll-mt-24 text-2xl font-bold text-slate-100 mt-8 mb-3 border-b border-slate-800 pb-2"
            >
              {headingContent}
            </h2>
          );
        } else if (level === 3) {
          elements.push(
            <h3
              key={`h3-${i}`}
              id={id}
              tabIndex={-1}
              className="scroll-mt-24 text-xl font-semibold text-slate-100 mt-6 mb-2"
            >
              {headingContent}
            </h3>
          );
        } else {
          elements.push(
            <h4
              key={`h4-${i}`}
              id={id}
              tabIndex={-1}
              className="scroll-mt-24 text-base font-mono uppercase tracking-wider text-slate-200 mt-5 mb-2"
            >
              {headingContent}
            </h4>
          );
        }
        i++;
        continue;
      }

      // Horizontal rule
      if (/^([-*_])(?:\s*\1){2,}\s*$/.test(trimmed)) {
        elements.push(<hr key={`hr-${i}`} className="my-8 border-t border-slate-800" />);
        i++;
        continue;
      }

      // [VIDEO_PLAYER] token
      if (trimmed === '[VIDEO_PLAYER]') {
        elements.push(
          <div
            key={`video-${i}`}
            className="my-6 rounded-lg overflow-hidden border border-slate-700 shadow-lg bg-black"
          >
            {videoUrl ? (
              <video
                src={videoUrl}
                poster={posterUrl}
                controls
                className="w-full h-auto"
                playsInline
              />
            ) : (
              <div className="w-full aspect-video bg-slate-800 flex items-center justify-center px-4 text-center">
                <p className="text-slate-400 text-sm">Video content is currently unavailable.</p>
              </div>
            )}
          </div>
        );
        i++;
        continue;
      }

      // [[figure:id]] token
      const figMatch = trimmed.match(/^\[\[figure:([A-Za-z0-9_.:-]+)\]\]$/);
      if (figMatch) {
        const figureId = figMatch[1];
        const hasFigure =
          figureMap != null &&
          Object.prototype.hasOwnProperty.call(figureMap, figureId) &&
          figureMap[figureId] != null;

        if (hasFigure) {
          const figureNode = figureMap[figureId];
          elements.push(
            <figure key={`fig-${figureId}-${i}`} className="my-6" data-figure-id={figureId}>
              {onFigure ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest('a, button')) return;
                    onFigure(figureId);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onFigure(figureId);
                    }
                  }}
                  aria-label={`Inspect figure ${figureId}`}
                  className="cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  {figureNode}
                </div>
              ) : (
                figureNode
              )}
            </figure>
          );
        }
        i++;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('>')) {
        const quoteLines: string[] = [];
        const startIdx = i;
        while (i < bodyLines.length && bodyLines[i].trim().startsWith('>')) {
          quoteLines.push(bodyLines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        elements.push(
          <blockquote
            key={`quote-${startIdx}`}
            className="border-l-4 border-red-600/80 pl-4 pr-3 py-2 my-6 bg-slate-800/30 rounded-r-lg italic text-slate-300 leading-relaxed"
          >
            {parseInline(quoteLines.join(' '), ctx, `qt-${startIdx}`)}
          </blockquote>
        );
        continue;
      }

      // Table
      if (
        trimmed.startsWith('|') &&
        i + 1 < bodyLines.length &&
        isTableSeparatorLine(bodyLines[i + 1])
      ) {
        const startIdx = i;
        const headers = splitTableRow(trimmed);
        const alignments = parseTableAlignments(bodyLines[i + 1]);
        const rows: string[][] = [];
        i += 2;
        while (i < bodyLines.length && bodyLines[i].trim().startsWith('|')) {
          rows.push(splitTableRow(bodyLines[i]));
          i++;
        }

        const alignClass = (idx: number) => {
          const align = alignments[idx] ?? 'left';
          if (align === 'center') return 'text-center';
          if (align === 'right') return 'text-right';
          return 'text-left';
        };

        elements.push(
          <div
            key={`table-${startIdx}`}
            className="overflow-x-auto my-6 rounded-lg border border-slate-700 shadow-lg bg-slate-900/30"
          >
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-800/80 text-slate-200">
                  {headers.map((header, hIdx) => (
                    <th
                      key={hIdx}
                      className={`border border-slate-700 px-4 py-3 font-bold uppercase tracking-wider text-xs ${alignClass(hIdx)}`}
                    >
                      {parseInline(header, ctx, `th-${startIdx}-${hIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="even:bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
                  >
                    {headers.map((_, cIdx) => (
                      <td
                        key={cIdx}
                        className={`border border-slate-700 px-4 py-3 text-slate-300 ${alignClass(cIdx)}`}
                      >
                        {parseInline(row[cIdx] ?? '', ctx, `td-${startIdx}-${rIdx}-${cIdx}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      // Lists (unordered & ordered, supporting 1 nesting level)
      const firstList = parseListLine(line);
      if (firstList) {
        const startIdx = i;
        const rootOrdered = firstList.ordered;
        const entries: ListEntry[] = [];

        while (i < bodyLines.length) {
          const parsed = parseListLine(bodyLines[i]);
          if (!parsed) break;

          if (parsed.indent < 2) {
            // Different root list type starts a new list block
            if (entries.length > 0 && parsed.ordered !== rootOrdered) break;
            entries.push({ text: parsed.text, children: [] });
          } else {
            // Nested item (1 nesting level)
            if (entries.length === 0) {
              entries.push({ text: parsed.text, children: [] });
            } else {
              const parent = entries[entries.length - 1];
              const lastGroup = parent.children[parent.children.length - 1];
              if (lastGroup && lastGroup.ordered === parsed.ordered) {
                lastGroup.items.push(parsed.text);
              } else {
                parent.children.push({ ordered: parsed.ordered, items: [parsed.text] });
              }
            }
          }
          i++;
        }

        const ListTag = rootOrdered ? 'ol' : 'ul';
        const listClass = rootOrdered
          ? 'list-decimal pl-6 space-y-2 mb-5 text-slate-300'
          : 'list-disc pl-6 space-y-2 mb-5 text-slate-300';

        elements.push(
          <ListTag key={`list-${startIdx}`} className={listClass}>
            {entries.map((entry, eIdx) => (
              <li key={eIdx} className="leading-relaxed">
                <span>{parseInline(entry.text, ctx, `li-${startIdx}-${eIdx}`)}</span>
                {entry.children.map((sub, sIdx) => {
                  const SubTag = sub.ordered ? 'ol' : 'ul';
                  const subClass = sub.ordered
                    ? 'list-decimal pl-5 mt-2 space-y-1.5 text-slate-300'
                    : 'list-disc pl-5 mt-2 space-y-1.5 text-slate-300';
                  return (
                    <SubTag key={sIdx} className={subClass}>
                      {sub.items.map((subText, stIdx) => (
                        <li key={stIdx} className="leading-relaxed">
                          {parseInline(subText, ctx, `sub-${startIdx}-${eIdx}-${sIdx}-${stIdx}`)}
                        </li>
                      ))}
                    </SubTag>
                  );
                })}
              </li>
            ))}
          </ListTag>
        );
        continue;
      }

      // Paragraph (accumulate consecutive non-block lines)
      const paraStart = i;
      const paraLines: string[] = [trimmed];
      i++;
      while (
        i < bodyLines.length &&
        !isBlockStarter(bodyLines[i], bodyLines[i + 1])
      ) {
        paraLines.push(bodyLines[i].trim());
        i++;
      }

      elements.push(
        <p key={`p-${paraStart}`} className="text-slate-300 mb-4 leading-relaxed">
          {parseInline(paraLines.join(' '), ctx, `p-${paraStart}`)}
        </p>
      );
    }

    return { blocks: elements, footnotes: footnoteDefs, ctx };
  }, [source, figureMap, onFigure, videoUrl, posterUrl, scrollToTarget]);

  if (!source) return null;

  return (
    <div className={`dossier-markdown font-[Fraunces,Georgia,serif] text-base sm:text-[1.0625rem] ${className}`}>
      {rendered.blocks}

      {rendered.footnotes.length > 0 && rendered.ctx && (
        <section
          aria-label="References"
          className="mt-10 pt-6 border-t border-slate-800 font-sans"
        >
          <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">
            References
          </h3>
          <ol className="space-y-2.5 text-sm text-slate-300">
            {rendered.footnotes.map((fn) => (
              <li
                key={fn.id}
                id={`ref-${fn.id}`}
                tabIndex={-1}
                className="flex items-start gap-2.5 rounded-md px-2 py-1.5 target:bg-slate-800/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              >
                <span className="font-mono text-xs text-slate-400 pt-0.5 shrink-0">
                  [{fn.id}]
                </span>
                <span className="flex-1 leading-relaxed">
                  {parseInline(fn.rawText, rendered.ctx!, `fn-body-${fn.id}`)}
                  <a
                    href={`#fnref-${fn.id}`}
                    onClick={(e) => scrollToTarget(e, `fnref-${fn.id}`)}
                    aria-label={`Back to citation ${fn.id}`}
                    className="ml-2 inline-flex items-center justify-center min-w-[26px] min-h-[26px] px-1.5 rounded text-xs font-mono text-slate-300 hover:text-white hover:bg-red-600 border border-slate-700 hover:border-red-600 transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    ↩
                  </a>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
};
