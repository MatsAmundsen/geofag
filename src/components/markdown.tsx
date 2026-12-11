import { Children, cloneElement, isValidElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PhotoFigure } from "@/components/photo-figure";
import { TableScroll } from "@/components/scroll-frame";
import { AnchoredHeading, type HeadingIdCursor } from "@/lib/poster-heading";
import { getPosterPhotoFigure } from "@/lib/poster-figures";
import { cn } from "@/lib/utils";

function MarkdownImage({ src, alt }: { src?: string; alt?: string }) {
  const photo = getPosterPhotoFigure(typeof src === "string" ? src : undefined);
  if (photo) {
    return (
      <PhotoFigure
        src={photo.src}
        alt={photo.alt || alt || ""}
        heading={photo.heading}
        caption={photo.caption}
        marks={photo.marks}
        points={photo.points}
      />
    );
  }
  return (
    <img
      src={typeof src === "string" ? src : undefined}
      alt={alt ?? ""}
      className="w-full rounded-xl border border-border"
      loading="lazy"
    />
  );
}

/**
 * Render post Markdown to styled HTML. Element overrides (rather than a
 * `prose` plugin, which this project does not include) keep the output in the
 * site's typographic voice. Used both for the published post and for the live
 * editor preview, so what you type is what you get.
 */
type HastNode = {
  type?: string;
  tagName?: string;
  value?: string;
  children?: HastNode[];
  properties?: Record<string, unknown>;
};

function hastText(node: HastNode | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(hastText).join("");
}

function plainInlineMd(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Last ATX heading in a markdown chunk, used as a table caption across widget splits. */
export function lastMarkdownHeading(markdown: string): string {
  let last = "";
  for (const match of markdown.matchAll(/^#{1,6}[ \t]+(.+)$/gm)) {
    const text = plainInlineMd(match[1] ?? "");
    if (text) last = text;
  }
  return last;
}

function labelParagraph(node: HastNode): string {
  if (node.tagName !== "p") return "";
  const meaningful = (node.children ?? []).filter(
    (child) => child.type === "element" || (child.type === "text" && (child.value ?? "").trim()),
  );
  if (meaningful.length !== 1 || meaningful[0]?.tagName !== "strong") return "";
  const text = hastText(node).replace(/\s+/g, " ").trim();
  if (!text || text.length > 90) return "";
  return text;
}

/**
 * Give each table a caption from the heading already in the chapter, or from a
 * short bold label immediately above the table (for example «Magmatyper»).
 * The caption stays in the accessibility tree and is visually hidden, because
 * that heading or label is already on the page.
 */
function rehypeTableCaptions(fallback: string) {
  return () => (tree: HastNode) => {
    let heading = fallback;
    const walk = (node: HastNode) => {
      const children = node.children ?? [];
      let pendingLabel = "";
      for (const child of children) {
        if (child.type === "text" && !(child.value ?? "").trim()) continue;
        if (child.type === "element" && child.tagName && /^h[1-6]$/.test(child.tagName)) {
          const text = hastText(child).replace(/\s+/g, " ").trim();
          if (text) heading = text;
          pendingLabel = "";
          walk(child);
          continue;
        }
        const label = child.type === "element" ? labelParagraph(child) : "";
        if (label) {
          pendingLabel = label;
          continue;
        }
        if (child.type === "element" && child.tagName === "table") {
          const kids = child.children ?? [];
          const hasCaption = kids.some((kid) => kid.tagName === "caption");
          const text = (pendingLabel || heading).trim();
          if (!hasCaption && text) {
            kids.unshift({
              type: "element",
              tagName: "caption",
              properties: { className: ["sr-only"] },
              children: [{ type: "text", value: text }],
            });
            child.children = kids;
          }
          pendingLabel = "";
          continue;
        }
        pendingLabel = "";
        if (child.type === "element") walk(child);
      }
    };
    walk(tree);
  };
}

function classTokens(className: unknown): string[] {
  if (typeof className === "string") return className.split(/\s+/).filter(Boolean);
  if (Array.isArray(className)) return className.flatMap(classTokens);
  return [];
}

function splitCaption(children: ReactNode): { caption: ReactNode | null; hidden: boolean; body: ReactNode[] } {
  const body: ReactNode[] = [];
  let caption: ReactNode | null = null;
  let hidden = false;
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) {
      body.push(child);
      return;
    }
    const props = child.props as {
      node?: { tagName?: string; properties?: { className?: unknown } };
      className?: unknown;
      children?: ReactNode;
    };
    const tag = typeof child.type === "string" ? child.type : props.node?.tagName;
    if (tag === "caption") {
      caption = props.children ?? null;
      const tokens = [
        ...classTokens(props.className),
        ...classTokens(props.node?.properties?.className),
      ];
      hidden = tokens.includes("sr-only");
      return;
    }
    body.push(child);
  });
  return { caption, hidden, body };
}

/**
 * Bare Bergarter (wordTables): kildenøkler som «u.å.-a)» eller «u.å.-b;» skal
 * ikke brytes etter bindestreken. Nøkkelen pakkes i <span whitespace-nowrap>.
 * Teksten endres ikke; bare oppmerkingen rundt den.
 */
const KILDENOKKEL = /(u\.å\.-[a-z]\)?)/g;
const KILDENOKKEL_HEL = /^u\.å\.-[a-z]\)?$/;

function holdKildenoklerSamlet(node: ReactNode): ReactNode {
  if (typeof node === "string") {
    if (!node.includes("u.å.-")) return node;
    return node.split(KILDENOKKEL).map((del, i) =>
      KILDENOKKEL_HEL.test(del) ? (
        <span key={i} className="whitespace-nowrap">
          {del}
        </span>
      ) : (
        del
      ),
    );
  }
  if (Array.isArray(node)) {
    return Children.map(node, (barn) => holdKildenoklerSamlet(barn));
  }
  if (isValidElement<{ children?: ReactNode }>(node) && node.props.children != null) {
    return cloneElement(node, undefined, holdKildenoklerSamlet(node.props.children));
  }
  return node;
}

export function Markdown({
  children,
  className,
  scrollTables = false,
  wrapTables = false,
  wordTables = false,
  captionFallback = "",
  searchable = false,
  headingIds,
}: {
  children: string;
  className?: string;
  /** Keep table text on one line and scroll the frame sideways. */
  scrollTables?: boolean;
  /** Let table text wrap so the page itself does not scroll sideways. */
  wrapTables?: boolean;
  /**
   * Bare Bergarter: cellene bryter bare på ordgrenser (ikke midt i ord), og
   * tabellen er så bred som innholdet krever, men aldri bredere enn rammen når
   * den får plass. Ruller sideveis bare når lengste ord i kolonnene ikke får plass.
   */
  wordTables?: boolean;
  /** Heading from the previous markdown chunk, when a widget sits between heading and table. */
  captionFallback?: string;
  /** Marker teksten som brødtekst for søket (treffene i søkeindeksen ligger her). */
  searchable?: boolean;
  /** Delt kø for hele kapitlet. Uten kø får overskriftene ingen id. */
  headingIds?: HeadingIdCursor;
}) {
  const nowrap = scrollTables && !wrapTables && !wordTables;
  const celleOrd = "border border-border px-2 py-1 align-top [overflow-wrap:normal] [word-break:normal] [hyphens:manual]";
  return (
    <div
      className={cn("space-y-4 text-base leading-relaxed text-foreground/90", className)}
      data-sok-tekst={searchable ? "" : undefined}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeTableCaptions(captionFallback)]}
        components={{
          h1: ({ children }) => (
            <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <AnchoredHeading
              tag="h2"
              cursor={headingIds}
              className="mt-8 font-display text-2xl font-medium tracking-tight text-foreground"
            >
              {children}
            </AnchoredHeading>
          ),
          h3: ({ children }) => (
            <AnchoredHeading
              tag="h3"
              cursor={headingIds}
              className="mt-6 font-display text-xl font-medium tracking-tight text-foreground"
            >
              {children}
            </AnchoredHeading>
          ),
          h4: ({ children }) => (
            <h4 className="mt-4 font-display text-lg font-medium tracking-tight text-foreground">
              {children}
            </h4>
          ),
          p: ({ children }) => {
            const visible = Children.toArray(children).filter(
              (child) => !(typeof child === "string" && !child.trim()),
            );
            if (
              visible.length === 1 &&
              isValidElement(visible[0]) &&
              (visible[0].type === PhotoFigure || visible[0].type === MarkdownImage)
            ) {
              return visible[0];
            }
            return <p>{children}</p>;
          },
          a: ({ href, children }) => (
            <a
              href={href}
              className="text-primary underline decoration-1 underline-offset-[0.18em] hover:decoration-2"
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={href?.startsWith("http") ? "noreferrer" : undefined}
            >
              {children}
            </a>
          ),
          ul: ({ children }) => <ul className="list-disc space-y-1 pl-6">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal space-y-1 pl-6">{children}</ol>,
          blockquote: ({ children }) => (
            <blockquote className="kapittel-callout">
              {children}
            </blockquote>
          ),
          code: ({ children }) => (
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">{children}</code>
          ),
          // Lange kodeblokker ruller inne i blokken, så siden ikke ruller sideveis på smale skjermer.
          pre: ({ children }) => <pre
            tabIndex={0}
            role="region"
            aria-label="Programkode"
            className="max-w-full overflow-x-auto rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {children}
          </pre>,
          img: MarkdownImage,
          hr: () => <hr className="border-border" />,
          table: ({ children }: { children?: ReactNode }) => {
            const { caption, hidden, body } = splitCaption(children);
            return (
              <TableScroll
                caption={caption ?? "Tabell"}
                visuallyHiddenCaption={hidden || caption == null}
                className={wordTables ? "scroll-frame--hint-over" : undefined}
                tableClassName={
                  nowrap
                    ? "w-max border-collapse text-left text-sm"
                    : wordTables
                      ? "w-fit border-collapse text-left text-sm"
                      : "w-full border-collapse text-left text-sm"
                }
              >
                {body}
              </TableScroll>
            );
          },
          th: ({ children }: { children?: ReactNode }) => (
            <th
              className={
                nowrap
                  ? "whitespace-nowrap border border-border px-2 py-1 font-medium"
                  : wordTables
                    ? `${celleOrd} font-medium`
                    : "border border-border px-2 py-1 align-top font-medium [overflow-wrap:anywhere]"
              }
            >
              {wordTables ? holdKildenoklerSamlet(children) : children}
            </th>
          ),
          td: ({ children }: { children?: ReactNode }) => (
            <td
              className={
                nowrap
                  ? "whitespace-nowrap border border-border px-2 py-1 align-top"
                  : wordTables
                    ? celleOrd
                    : "border border-border px-2 py-1 align-top [overflow-wrap:anywhere]"
              }
            >
              {wordTables ? holdKildenoklerSamlet(children) : children}
            </td>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
