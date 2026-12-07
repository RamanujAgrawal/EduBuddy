import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@clerk/react';
import { BookOpen, Loader2, MessageSquareText, Send, Square, Trash2, X } from 'lucide-react';
import { streamTutorChat } from '../lib/api';
import MarkdownRenderer from './MarkdownRenderer';

const SUGGESTED_PROMPTS = [
  'Summarize the key takeaways from this lesson',
  'Walk through a concrete example',
  'Highlight common mistakes in this topic',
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
        className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-xs transition-opacity duration-300 ease-out lg:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Slide-over Drawer on < lg, Sticky Split Pane on lg+ */}
      <aside
        aria-label="Lesson tutor"
        className={`fixed inset-y-0 right-0 z-50 flex h-dvh w-full max-w-md flex-col overflow-hidden bg-white shadow-sm transition-transform duration-300 ease-out dark:bg-[#18181B] lg:static lg:z-auto lg:h-[calc(100dvh-5.5rem)] lg:max-w-none lg:rounded-xl lg:border lg:border-[#1C1917]/10 lg:shadow-xs lg:transition-none dark:lg:border-white/[0.08] ${
          isOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full lg:hidden'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1C1917]/10 bg-white px-4 py-3 dark:border-white/[0.08] dark:bg-[#18181B]">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] text-[#57534E] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#A1A1A8]">
              <MessageSquareText className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-medium leading-tight text-[#1C1917] dark:text-[#EDEDEB]">
                Lesson tutor
              </h3>
              <p className="truncate text-xs text-[#78716C] dark:text-[#7D7D85]">
                {lesson?.title || 'Current lesson'}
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
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#78716C] transition-colors duration-150 ease-out hover:bg-[#EFECE6] hover:text-[#1C1917] dark:text-[#7D7D85] dark:hover:bg-[#232327] dark:hover:text-[#EDEDEB]"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              title="Close lesson tutor"
              aria-label="Close lesson tutor"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#78716C] transition-colors duration-150 ease-out hover:bg-[#EFECE6] hover:text-[#1C1917] dark:text-[#7D7D85] dark:hover:bg-[#232327] dark:hover:text-[#EDEDEB]"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Message Feed */}
        <div
          ref={scrollRef}
          className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden bg-[#F7F5F0] p-4 dark:bg-[#121214]"
        >
          {messages.length === 0 ? (
            <div className="space-y-4 pt-1">
              <div className="rounded-xl border border-[#1C1917]/10 bg-white p-4 dark:border-white/[0.08] dark:bg-[#18181B]">
                <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-[#1D4ED8] dark:text-blue-400">
                  <BookOpen className="h-4 w-4" strokeWidth={1.5} />
                  Study assistant
                </div>
                <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A1A1A8]">
                  Ask questions about{' '}
                  <strong className="font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                    {lesson?.title}
                  </strong>
                  . Explanations stay grounded in the active lesson material.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-[#78716C] dark:text-[#7D7D85]">
                  Suggested prompts
                </p>
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="flex min-h-[44px] w-full items-center rounded-lg border border-[#1C1917]/10 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#1C1917] transition-colors duration-150 ease-out hover:bg-[#FAF9F6] dark:border-white/[0.08] dark:bg-[#18181B] dark:text-[#EDEDEB] dark:hover:bg-[#232327]"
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
                      ? 'bg-[#1D4ED8] text-white dark:bg-[#232327] dark:text-[#EDEDEB]'
                      : 'border border-[#1C1917]/10 bg-white text-[#1C1917] dark:border-white/[0.08] dark:bg-[#18181B] dark:text-[#EDEDEB]'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                      {msg.content}
                    </p>
                  ) : msg.content ? (
                    <MarkdownRenderer content={msg.content} compact />
                  ) : (
                    <div className="flex items-center gap-2 py-1 text-xs text-[#78716C] dark:text-[#7D7D85]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1D4ED8] dark:text-blue-400" strokeWidth={1.5} />
                      Thinking
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Error banner */}
        {error && (
          <div className="border-t border-[#DC2626]/20 bg-rose-50 px-3.5 py-2 text-xs text-[#DC2626] dark:border-[#E5484D]/30 dark:bg-rose-950/40 dark:text-[#E5484D]">
            {error}
          </div>
        )}

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="border-t border-[#1C1917]/10 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-3 dark:border-white/[0.08] dark:bg-[#18181B]"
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
              placeholder="Ask about this lesson"
              className="min-h-[44px] flex-1 resize-none rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-3 py-2 text-base text-[#1C1917] placeholder-[#78716C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 md:text-sm dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB] dark:placeholder-[#7D7D85]"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={handleStop}
                title="Stop generating"
                aria-label="Stop generating"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#DC2626] text-white transition-colors duration-150 ease-out hover:bg-red-700"
              >
                <Square className="h-4 w-4 fill-current" strokeWidth={1.5} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                title="Send message"
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8] text-white transition-colors duration-150 ease-out hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#EDEDEB] dark:text-[#121214]"
              >
                <Send className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )}
          </div>
          <p className="mt-1.5 text-xs text-[#78716C] dark:text-[#7D7D85]">
            Enter to send · Shift+Enter for new line
          </p>
        </form>
      </aside>
    </>
  );
}
