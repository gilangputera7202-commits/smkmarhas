import type { ReactNode } from "react";
import { resolveMediaUrl } from "@/lib/api";

function looksLikeHtml(value: string): boolean {
  return /<(p|h1|h2|h3|h4|ul|ol|li|strong|b|em|i|blockquote|a|img|figure|br|div)\b/i.test(
    value,
  );
}

function isSafeHref(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("mailto:")
  );
}

/**
 * Parses inline Markdown (**bold**, __bold__, *italic*, `code`, [label](url)) into React nodes.
 */
function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenRegex =
    /(\*\*[^*\n]+?\*\*|__[^_\n]+?__|`[^`\n]+?`|\[[^\]\n]+?\]\([^)\s]+?\)|\*[^*\n]+?\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (
      (token.startsWith("**") && token.endsWith("**")) ||
      (token.startsWith("__") && token.endsWith("__"))
    ) {
      const inner = token.slice(2, -2);
      nodes.push(
        <strong key={key} className="font-bold text-slate-950">
          {renderInlineMarkdown(inner, `${key}-b`)}
        </strong>,
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] font-medium text-slate-900"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]\n]+?)\]\(([^)\s]+?)\)$/);
      if (linkMatch && isSafeHref(linkMatch[2])) {
        const [, label, href] = linkMatch;
        const isExternal = href.startsWith("http://") || href.startsWith("https://");
        nodes.push(
          <a
            key={key}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="font-semibold text-slate-900 underline decoration-slate-400 underline-offset-4 transition hover:decoration-slate-900"
          >
            {label}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      const inner = token.slice(1, -1);
      nodes.push(
        <em key={key} className="italic text-slate-800">
          {renderInlineMarkdown(inner, `${key}-i`)}
        </em>,
      );
    } else {
      nodes.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

type MarkdownBlock =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "h4"; text: string }
  | { type: "hr" }
  | { type: "blockquote"; lines: string[] }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "p"; lines: string[] };

function parseMarkdownBlocks(raw: string): MarkdownBlock[] {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (/^---+$|^\*\*\*+$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    const h4Match = trimmed.match(/^####\s+(.+)$/);
    if (h4Match) {
      blocks.push({ type: "h4", text: h4Match[1].trim() });
      i++;
      continue;
    }

    const h3Match = trimmed.match(/^###\s+(.+)$/);
    if (h3Match) {
      blocks.push({ type: "h3", text: h3Match[1].trim() });
      i++;
      continue;
    }

    const h2Match = trimmed.match(/^#{1,2}\s+(.+)$/);
    if (h2Match) {
      blocks.push({ type: "h2", text: h2Match[1].trim() });
      i++;
      continue;
    }

    if (/^>\s?/.test(trimmed)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ type: "blockquote", lines: quoteLines });
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const pLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        /^#{1,4}\s+/.test(cur) ||
        /^>\s?/.test(cur) ||
        /^[-*+]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur) ||
        /^---+$|^\*\*\*+$/.test(cur)
      ) {
        break;
      }
      pLines.push(cur);
      i++;
    }
    if (pLines.length > 0) {
      blocks.push({ type: "p", lines: pLines });
    }
  }

  return blocks;
}

/**
 * Renders rich HTML (from RichContentEditor) or Markdown/plain-text articles with clear editorial typography.
 */
export default function RichContentRenderer({
  content,
  className = "",
}: {
  content: string;
  className?: string;
}) {
  if (!content) return null;

  if (!looksLikeHtml(content)) {
    const blocks = parseMarkdownBlocks(content);

    return (
      <div
        className={`space-y-4 text-[15.5px] leading-[1.85] text-slate-700 sm:text-[16px] ${className}`}
      >
        {blocks.map((block, idx) => {
          const key = `md-${idx}`;
          switch (block.type) {
            case "h2":
              return (
                <h2
                  key={key}
                  className="font-display pt-4 text-xl font-bold tracking-tight text-slate-900 first:pt-0 sm:text-[1.4rem]"
                >
                  {renderInlineMarkdown(block.text, key)}
                </h2>
              );
            case "h3":
              return (
                <h3
                  key={key}
                  className="font-display pt-3 text-lg font-bold tracking-tight text-slate-900 first:pt-0"
                >
                  {renderInlineMarkdown(block.text, key)}
                </h3>
              );
            case "h4":
              return (
                <h4
                  key={key}
                  className="font-display pt-2 text-base font-bold text-slate-900 first:pt-0"
                >
                  {renderInlineMarkdown(block.text, key)}
                </h4>
              );
            case "hr":
              return <hr key={key} className="my-6 border-slate-200" />;
            case "blockquote":
              return (
                <blockquote
                  key={key}
                  className="my-5 rounded-r-2xl border-l-4 border-slate-900 bg-slate-50 px-5 py-4 text-slate-800 italic"
                >
                  {block.lines.map((line, lineIdx) => (
                    <p key={`${key}-q-${lineIdx}`} className={lineIdx > 0 ? "mt-2" : ""}>
                      {renderInlineMarkdown(line, `${key}-q-${lineIdx}`)}
                    </p>
                  ))}
                </blockquote>
              );
            case "ul":
              return (
                <ul
                  key={key}
                  className="my-3 list-disc space-y-2 pl-6 marker:text-slate-400"
                >
                  {block.items.map((item, itemIdx) => (
                    <li key={`${key}-li-${itemIdx}`}>
                      {renderInlineMarkdown(item, `${key}-li-${itemIdx}`)}
                    </li>
                  ))}
                </ul>
              );
            case "ol":
              return (
                <ol
                  key={key}
                  className="my-3 list-decimal space-y-2 pl-6 marker:font-semibold marker:text-slate-500"
                >
                  {block.items.map((item, itemIdx) => (
                    <li key={`${key}-oli-${itemIdx}`}>
                      {renderInlineMarkdown(item, `${key}-oli-${itemIdx}`)}
                    </li>
                  ))}
                </ol>
              );
            case "p":
            default:
              return (
                <p key={key}>
                  {block.lines.map((line, lineIdx) => (
                    <span key={`${key}-l-${lineIdx}`}>
                      {lineIdx > 0 && <br />}
                      {renderInlineMarkdown(line, `${key}-l-${lineIdx}`)}
                    </span>
                  ))}
                </p>
              );
          }
        })}
      </div>
    );
  }

  // Hydrate relative /uploads/ images and normalize any accidental Markdown headings/bold inside mixed HTML
  const hydratedHtml = content
    .replace(
      /(src=["'])(\/uploads\/[^"']+)(["'])/gi,
      (_m, prefix: string, url: string, suffix: string) =>
        `${prefix}${resolveMediaUrl(url)}${suffix}`,
    )
    .replace(/^###\s+(.+)$/gm, "<h3>$1</h3>")
    .replace(/^##\s+(.+)$/gm, "<h2>$1</h2>")
    .replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");

  return (
    <div
      className={`space-y-4 text-[15.5px] leading-[1.85] text-slate-700 sm:text-[16px] [&_a]:font-semibold [&_a]:text-slate-900 [&_a]:underline [&_a]:decoration-slate-400 [&_a]:underline-offset-4 hover:[&_a]:decoration-slate-900 [&_b]:font-bold [&_b]:text-slate-950 [&_blockquote]:my-5 [&_blockquote]:rounded-r-2xl [&_blockquote]:border-l-4 [&_blockquote]:border-slate-900 [&_blockquote]:bg-slate-50 [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:text-slate-800 [&_blockquote]:italic [&_figcaption]:mt-2.5 [&_figcaption]:text-center [&_figcaption]:text-xs [&_figcaption]:leading-relaxed [&_figcaption]:text-slate-500 [&_figure]:my-6 [&_h2]:font-display [&_h2]:pt-4 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-slate-900 sm:[&_h2]:text-[1.4rem] [&_h3]:font-display [&_h3]:pt-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:tracking-tight [&_h3]:text-slate-900 [&_h4]:font-display [&_h4]:pt-2 [&_h4]:text-base [&_h4]:font-bold [&_h4]:text-slate-900 [&_img]:mx-auto [&_img]:my-4 [&_img]:max-h-[680px] [&_img]:w-full [&_img]:rounded-2xl [&_img]:border [&_img]:border-slate-200/80 [&_img]:bg-slate-50 [&_img]:object-contain [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_strong]:font-bold [&_strong]:text-slate-950 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 ${className}`}
      dangerouslySetInnerHTML={{ __html: hydratedHtml }}
    />
  );
}
