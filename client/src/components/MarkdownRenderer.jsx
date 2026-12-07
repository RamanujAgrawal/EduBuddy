import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy } from 'lucide-react';
import { useToast } from '../context/ToastContext';

function CodeBlock({ inline, className, children, ...props }) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();
  const match = /language-(\w+)/.exec(className || '');
  const codeText = String(children).replace(/\n$/, '');

  if (inline) {
    return (
      <code
        className="break-words rounded bg-[#EFECE6] px-1.5 py-0.5 font-mono text-[0.85em] text-[#1C1917] dark:bg-[#232327] dark:text-[#EDEDEB]"
        {...props}
      >
        {children}
      </code>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      showToast('Code copied to clipboard', 'info');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="my-4 w-full max-w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#121214] text-[#EDEDEB] shadow-xs">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#18181B] px-3.5 py-1.5 text-xs text-[#A1A1A8]">
        <span className="font-mono">{match?.[1] || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[36px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1 text-[#A1A1A8] transition-colors duration-150 ease-out hover:bg-[#232327] hover:text-[#EDEDEB]"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#4CC38A]" strokeWidth={1.5} />
          ) : (
            <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
          )}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="w-full overflow-x-auto">
        <pre className="p-4 font-mono text-[13px] leading-relaxed">
          <code className={className} {...props}>
            {children}
          </code>
        </pre>
      </div>
    </div>
  );
}

export default function MarkdownRenderer({ content, compact = false }) {
  return (
    <div
      className={`min-w-0 max-w-full break-words text-[#57534E] dark:text-[#A1A1A8] ${
        compact ? 'text-sm leading-relaxed' : 'text-[15px] leading-[1.65]'
      }`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-3 mt-6 text-2xl font-medium text-[#1C1917] dark:text-[#EDEDEB]">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-2.5 mt-6 text-xl font-medium text-[#1C1917] dark:text-[#EDEDEB]">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-4 text-base font-medium text-[#1C1917] dark:text-[#EDEDEB]">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="mb-3.5 last:mb-0">{children}</p>,
          ul: ({ children }) => <ul className="mb-3.5 list-disc space-y-1.5 pl-5">{children}</ul>,
          ol: ({ children }) => <ol className="mb-3.5 list-decimal space-y-1.5 pl-5">{children}</ol>,
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-4 rounded-r-lg border-l-2 border-[#1D4ED8] bg-[#FAF9F6] px-4 py-2.5 text-[#1C1917] dark:border-blue-400 dark:bg-[#232327] dark:text-[#EDEDEB]">
              {children}
            </blockquote>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#1C1917] dark:text-[#EDEDEB]">
              {children}
            </strong>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#1D4ED8] underline decoration-[#1D4ED8]/40 underline-offset-2 hover:text-[#1E40AF] dark:text-blue-400 dark:decoration-blue-400/40"
            >
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="my-4 w-full overflow-x-auto rounded-xl border border-[#1C1917]/10 dark:border-white/[0.08]">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#FAF9F6] text-[#1C1917] dark:bg-[#232327] dark:text-[#EDEDEB]">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-[#1C1917]/10 px-3 py-2 font-medium dark:border-white/[0.08]">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-[#1C1917]/10 px-3 py-2 dark:border-white/[0.08]">
              {children}
            </td>
          ),
          code: CodeBlock,
        }}
      >
        {content || ''}
      </ReactMarkdown>
    </div>
  );
}
