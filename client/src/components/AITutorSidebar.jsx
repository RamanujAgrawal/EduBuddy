import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@clerk/react';
import { BookOpen, Loader2, MessageSquareText, Send, Square, Trash2, X } from 'lucide-react';
import { streamTutorChat } from '../lib/api';
import MarkdownRenderer from './MarkdownRenderer';

const SUGGESTED_PROMPTS = [
  'Summarize the key takeaways from this lesson.',
  'Walk me through an intuitive example of this concept.',
  'What are common mistakes students make here?',
];

export default function AITutorSidebar({
  isOpen,
  onClose,
  courseId,
  courseTitle,
  lesson,
}) {
  const { getToken } = useAuth();
  const [chatsByLesson, setChatsByLesson] = useState({});
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef(null);
  const scrollRef = useRef(null);

  const lessonId = lesson?._id ? String(lesson._id) : 'default';
  const messages = chatsByLesson[lessonId] || [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming, isOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, [lessonId]);

  const updateLessonMessages = (updater) => {
    setChatsByLesson((prev) => ({
      ...prev,
      [lessonId]: updater(prev[lessonId] || []),
    }));
  };

  const handleSend = async (promptOverride) => {
    const text = (promptOverride ?? input).trim();
    if (!text || isStreaming) return;

    setError('');
    if (!promptOverride) setInput('');

    const userMsg = { role: 'user', content: text };
    const nextHistory = [...messages, userMsg];

    updateLessonMessages(() => [...nextHistory, { role: 'assistant', content: '' }]);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    await streamTutorChat({
      getToken,
      signal: controller.signal,
      payload: {
        courseId,
        lessonId,
        courseTitle,
        lessonTitle: lesson?.title,
        lessonContent: lesson?.content,
        messages: nextHistory,
      },
      onToken: (token) => {
        updateLessonMessages((curr) => {
          const updated = [...curr];
          const lastIdx = updated.length - 1;
          if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
            updated[lastIdx] = {
              ...updated[lastIdx],
              content: updated[lastIdx].content + token,
            };
          }
          return updated;
        });
      },
      onDone: () => {
        setIsStreaming(false);
        abortRef.current = null;
      },
      onError: (err) => {
        setIsStreaming(false);
        abortRef.current = null;
        setError(err.message || 'Unable to reach Lesson Tutor.');
        updateLessonMessages((curr) => {
          const last = curr[curr.length - 1];
          if (last && last.role === 'assistant' && !last.content) {
            return curr.slice(0, -1);
          }
          return curr;
        });
      },
    });
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  const handleClear = () => {
    if (isStreaming) handleStop();
    setError('');
    updateLessonMessages(() => []);
  };

  return (
    <>
      {/* Mobile/Tablet Backdrop Overlay (< lg) */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs transition-opacity duration-300 lg:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Slide-over Drawer on < lg, Sticky Split Pane on lg+ */}
      <aside
        aria-label="Lesson Tutor"
        className={`fixed inset-y-0 right-0 z-50 flex h-dvh w-full max-w-md flex-col overflow-hidden bg-white shadow-sm transition-transform duration-300 ease-out dark:bg-[#111827] lg:static lg:z-auto lg:h-[calc(100dvh-5.5rem)] lg:max-w-none lg:rounded-xl lg:border lg:border-[#E2E8F0] lg:shadow-xs lg:transition-none dark:lg:border-[#1F2937] ${
          isOpen
            ? 'translate-x-0'
            : 'pointer-events-none translate-x-full lg:hidden'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3 dark:border-[#1F2937] dark:bg-[#111827]">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-blue-400">
              <MessageSquareText className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold leading-tight text-[#0F172A] dark:text-[#F8FAFC]">
                Lesson Tutor
              </h3>
              <p className="truncate text-[11px] text-[#475569] dark:text-[#94A3B8]">
                {lesson?.title || 'Current Lesson'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                title="Clear chat"
                aria-label="Clear chat"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#475569] transition hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-[#F8FAFC]"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              title="Close Lesson Tutor"
              aria-label="Close Lesson Tutor"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#475569] transition hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-[#F8FAFC]"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Message Feed */}
        <div
          ref={scrollRef}
          className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden bg-[#F8FAFC] p-4 dark:bg-[#0B0F19]"
        >
          {messages.length === 0 ? (
            <div className="space-y-4 pt-1">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Study Assistant
                </div>
                <p className="text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                  Ask anything about <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{lesson?.title}</strong>.
                  Explanations are grounded in the active lesson material.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  Suggested Prompts
                </p>
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="flex min-h-[44px] w-full items-center rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#0F172A] transition hover:border-slate-300 hover:bg-slate-50 dark:border-[#1F2937] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:border-slate-700 dark:hover:bg-slate-800/60"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex min-w-0 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`min-w-0 max-w-[92%] rounded-xl px-3.5 py-2.5 text-sm ${
                    msg.role === 'user'
                      ? 'bg-[#2563EB] text-white'
                      : 'border border-[#E2E8F0] bg-white text-[#0F172A] dark:border-[#1F2937] dark:bg-[#111827] dark:text-[#F8FAFC]'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                      {msg.content}
                    </p>
                  ) : msg.content ? (
                    <MarkdownRenderer content={msg.content} compact />
                  ) : (
                    <div className="flex items-center gap-2 py-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" strokeWidth={1.75} />
                      Thinking...
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Error banner */}
        {error && (
          <div className="border-t border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="border-t border-[#E2E8F0] bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-3 dark:border-[#1F2937] dark:bg-[#111827]"
        >
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask a question about this lesson..."
              className="min-h-[44px] flex-1 resize-none rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-base text-[#0F172A] placeholder-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15 md:text-sm dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC] dark:placeholder-slate-500"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={handleStop}
                title="Stop generating"
                aria-label="Stop generating"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-rose-600 text-white transition hover:bg-rose-700"
              >
                <Square className="h-4 w-4 fill-current" strokeWidth={1.75} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                title="Send message"
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )}
          </div>
          <p className="mt-1.5 text-[11px] text-[#475569] dark:text-[#94A3B8]">
            Lesson-grounded study assistant · Press Enter to send
          </p>
        </form>
      </aside>
    </>
  );
}
