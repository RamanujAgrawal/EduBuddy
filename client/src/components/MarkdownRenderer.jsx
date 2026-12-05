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
        className="break-words rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-[#0F172A] dark:bg-slate-800 dark:text-slate-100"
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
    <div className="my-4 w-full max-w-full overflow-hidden rounded-xl border border-[#1F2937] bg-[#0B0F19] text-slate-100 shadow-xs">
      <div className="flex items-center justify-between border-b border-[#1F2937] bg-[#111827] px-3.5 py-1.5 text-xs text-[#94A3B8]">
        <span className="font-mono uppercase tracking-wider">{match?.[1] || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[36px] min-w-[44px] items-center justify-center gap-1 rounded-lg px-2.5 py-1 text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.75} />
          ) : (
            <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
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
      className={`min-w-0 max-w-full break-words text-[#475569] dark:text-[#94A3B8] ${
        compact ? 'text-sm leading-relaxed' : 'text-[15.5px] leading-[1.65]'
      }`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-3 mt-6 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-2.5 mt-6 text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-4 text-base font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="mb-3.5 last:mb-0">{children}</p>,
          ul: ({ children }) => <ul className="mb-3.5 list-disc space-y-1.5 pl-5">{children}</ul>,
          ol: ({ children }) => <ol className="mb-3.5 list-decimal space-y-1.5 pl-5">{children}</ol>,
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-4 rounded-r-lg border-l-2 border-[#2563EB] bg-blue-50/50 px-4 py-2.5 text-[#0F172A] dark:bg-blue-950/30 dark:text-slate-200">
              {children}
            </blockquote>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {children}
            </strong>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#2563EB] underline decoration-blue-300 underline-offset-2 hover:text-[#1D4ED8] dark:text-blue-400 dark:decoration-blue-500/50"
            >
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="my-4 w-full overflow-x-auto rounded-xl border border-[#E2E8F0] dark:border-[#1F2937]">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B0F19] dark:text-[#F8FAFC]">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-[#E2E8F0] px-3 py-2 font-semibold dark:border-[#1F2937]">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-[#E2E8F0] px-3 py-2 dark:border-[#1F2937]">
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
