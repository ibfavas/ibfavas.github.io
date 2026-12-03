import React from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Props {
  content: string;
}

const preprocessMarkdown = (raw: string): string => {
  if (!raw) return '';
  let processed = raw.replace(
    /<img\s+[^>]*?src=["']([^"']+)["'][^>]*?(?:alt=["']([^"']*)["'])?[^>]*?\/?>|<img\s+[^>]*?(?:alt=["']([^"']*)["'])[^>]*?src=["']([^"']+)["'][^>]*?\/?>/gi,
    (_match, src1, alt1, alt2, src2) => {
      const src = src1 || src2 || '';
      const alt = alt1 || alt2 || 'Technical diagram';
      return `\n\n![${alt}](${src})\n\n`;
    }
  );
  processed = processed.replace(/<\/?div[^>]*>/gi, '\n');
  return processed;
};

const components: Components = {
  h1: ({ children }) => (
    <h1 className="text-2xl md:text-3xl font-bold text-ink mt-8 mb-4 tracking-tight border-b border-rule pb-3 font-display">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-xl md:text-2xl font-bold text-ink mt-9 mb-3 pt-4 border-t border-practical/40 tracking-tight flex items-center gap-2 font-display">
      <span aria-hidden="true" className="text-practical text-sm font-mono">//</span>
      <span>{children}</span>
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-lg md:text-xl font-semibold text-ink mt-6 mb-2 tracking-tight font-display">
      {children}
    </h3>
  ),
  p: ({ children, node }) =>
    node?.children.some((child) => child.type === 'element' && child.tagName === 'img') ? (
      <div>{children}</div>
    ) : (
      <p className="my-4 leading-relaxed text-ink-2">{children}</p>
    ),
  ul: ({ children }) => (
    <ul className="list-disc pl-6 space-y-2 my-4 marker:text-accent">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 space-y-2 my-4 marker:text-accent font-mono text-sm">{children}</ol>
  ),
  li: ({ children }) => <li className="text-ink-2 leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-practical pl-4 py-2 my-5 bg-paper-2/70 rounded-r text-ink-2 italic font-mono text-sm">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children, ...props }) => {
    const match = /language-(\w+)/.exec(className || '');
    const isInline = !match && !String(children).includes('\n');
    if (isInline) {
      return (
        <code
          className="bg-paper-3/85 border border-rule text-accent px-1.5 py-0.5 rounded font-mono text-[13px]"
          {...props}
        >
          {children}
        </code>
      );
    }
    return (
      <div className="relative my-5 rounded-card overflow-hidden border border-rule bg-paper/85">
        {match && (
          <div className="bg-paper-2/80 border-b border-rule px-4 py-1.5 nw-hud-label text-muted flex justify-between items-center">
            <span>{match[1]}</span>
            <span>RAW</span>
          </div>
        )}
        <pre className="p-4 overflow-x-auto text-[13px] font-mono leading-relaxed text-ink">
          <code className={className} {...props}>
            {children}
          </code>
        </pre>
      </div>
    );
  },
  table: ({ children }) => (
    <div className="overflow-x-auto my-6 border border-rule rounded-card bg-paper-2/75">
      <table className="w-full text-left text-sm font-mono border-collapse">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-paper-3/85 border-b border-rule text-ink nw-hud-label">{children}</thead>
  ),
  th: ({ children }) => (
    <th className="px-4 py-2.5 font-semibold border-r border-rule last:border-r-0">{children}</th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-2.5 border-b border-rule border-r border-rule last:border-r-0 text-ink-2">
      {children}
    </td>
  ),
  img: ({ src, alt }) => {
    const mediaClassName = 'w-full aspect-video h-auto max-h-[520px] object-contain mx-auto';
    return (
      <figure className="my-6 rounded-card overflow-hidden border border-rule bg-paper">
        {src === '/assets/ui/netpulse_demo.gif' || src === '/assets/ui/netpulse-demo.mp4' ? (
          <video
            className={mediaClassName}
            aria-label={alt || 'NetPulse recording'}
            poster="/assets/ui/netpulse-still.webp"
            src="/assets/ui/netpulse-demo.mp4"
            preload="metadata"
            controls
            autoPlay
            muted
            loop
            playsInline
            width="1280"
            height="720"
          >
            <a href="/assets/ui/netpulse-demo.mp4">Open the NetPulse recording</a>
          </video>
        ) : (
          <img
            src={src}
            alt={alt || 'Technical diagram'}
            className={mediaClassName}
            loading="lazy"
            decoding="async"
          />
        )}
        {alt && (
          <figcaption className="text-center font-mono text-xs text-muted py-2 border-t border-rule bg-paper-2">
            {alt}
          </figcaption>
        )}
      </figure>
    );
  },
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-accent hover:underline font-medium break-words"
    >
      {children}
    </a>
  ),
  hr: () => <hr className="border-t border-rule my-8" />,
};

export const MarkdownRenderer: React.FC<Props> = ({ content }) => {
  const sanitizedContent = preprocessMarkdown(content);

  return (
    <div className="markdown-body space-y-4 text-ink-2 text-[16px] leading-[1.7] font-sans">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {sanitizedContent}
      </ReactMarkdown>
    </div>
  );
};
