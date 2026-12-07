import { useState } from 'react';
import { useAuth } from '@clerk/react';
import {
  AlertTriangle,
  BookMarked,
  ExternalLink,
  Lightbulb,
  Loader2,
} from 'lucide-react';
import { api, getAuthHeaders } from '../lib/api';
import { useToast } from '../context/ToastContext';
import MarkdownRenderer from './MarkdownRenderer';

export default function CuratedResourcesPanel({ courseId, lesson }) {
  const { getToken } = useAuth();
  const { showToast } = useToast();
  const [resourcesByLesson, setResourcesByLesson] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lessonId = lesson?._id ? String(lesson._id) : '';
  const data = resourcesByLesson[lessonId];

  const handleCurate = async () => {
    if (!lessonId) return;
    setLoading(true);
    setError('');
    try {
      const headers = await getAuthHeaders(getToken);
      const res = await api.post(
        '/ai/curate-resources',
        { courseId, lessonId },
        { headers }
      );
      setResourcesByLesson((prev) => ({
        ...prev,
        [lessonId]: res.data.resources,
      }));
      showToast('Study notes ready');
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to load study notes and reading.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#1C1917]/10 bg-white p-4 shadow-xs sm:p-5 dark:border-white/[0.08] dark:bg-[#18181B]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400">Study guide</p>
            <h3 className="mt-1 text-lg font-medium text-[#1C1917] dark:text-[#EDEDEB]">
              Study notes and recommended reading
            </h3>
            <p className="text-sm text-[#57534E] dark:text-[#A1A1A8]">
              Structured takeaways, common pitfalls, and further reading tailored to your progress
            </p>
          </div>

          <button
            type="button"
            onClick={handleCurate}
            disabled={loading}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 ease-out hover:bg-[#1E40AF] disabled:opacity-60 sm:w-auto dark:bg-[#EDEDEB] dark:text-[#121214] dark:hover:bg-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                Loading notes
              </>
            ) : (
              <>
                <BookMarked className="h-4 w-4" strokeWidth={1.5} />
                {data ? 'Refresh study notes' : 'Load study notes'}
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-[#DC2626]/20 bg-rose-50 px-4 py-3 text-sm text-[#DC2626] dark:border-[#E5484D]/30 dark:bg-rose-950/40 dark:text-[#E5484D]">
            {error}
          </div>
        )}
      </div>

      {!data && !loading && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#1C1917]/15 bg-white px-6 py-14 text-center dark:border-white/[0.12] dark:bg-[#18181B]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#1C1917]/10 bg-[#FAF9F6] text-[#78716C] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#7D7D85]">
            <BookMarked className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h4 className="text-base font-medium text-[#1C1917] dark:text-[#EDEDEB]">
            Concise study notes
          </h4>
          <p className="mt-1 max-w-md text-sm text-[#57534E] dark:text-[#A1A1A8]">
            Load study notes above to review key takeaways, pitfalls, and recommended external
            topics for this lesson.
          </p>
        </div>
      )}

      {data && (
        <div className="space-y-5">
          {data.studyNotes && (
            <div className="rounded-xl border border-[#1C1917]/10 bg-white p-4 shadow-xs sm:p-6 dark:border-white/[0.08] dark:bg-[#18181B]">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                <BookMarked className="h-4 w-4 text-[#78716C] dark:text-[#7D7D85]" strokeWidth={1.5} />
                Structured study notes
              </h4>
              <MarkdownRenderer content={data.studyNotes} compact />
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {data.keyTakeaways?.length > 0 && (
              <div className="rounded-xl border border-[#1C1917]/10 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#18181B]">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                  <Lightbulb className="h-4 w-4 text-[#16A34A] dark:text-[#4CC38A]" strokeWidth={1.5} />
                  Key takeaways
                </h4>
                <ul className="space-y-2 text-sm text-[#57534E] dark:text-[#A1A1A8]">
                  {data.keyTakeaways.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D4ED8] dark:bg-blue-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {data.commonPitfalls?.length > 0 && (
              <div className="rounded-xl border border-[#1C1917]/10 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#18181B]">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" strokeWidth={1.5} />
                  Common pitfalls
                </h4>
                <ul className="space-y-2 text-sm text-[#57534E] dark:text-[#A1A1A8]">
                  {data.commonPitfalls.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {data.recommendedTopics?.length > 0 && (
            <div className="rounded-xl border border-[#1C1917]/10 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#18181B]">
              <h4 className="mb-3 text-sm font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                Recommended reading topics
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {data.recommendedTopics.map((topic, idx) => (
                  <a
                    key={idx}
                    href={`https://www.google.com/search?q=${encodeURIComponent(
                      topic.searchQuery || topic.topic
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-[44px] flex-col justify-between rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] p-3.5 transition-colors duration-150 ease-out hover:border-[#1C1917]/25 dark:border-white/[0.08] dark:bg-[#121214] dark:hover:border-white/20"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                        {topic.topic}
                      </p>
                      <ExternalLink
                        className="h-4 w-4 shrink-0 text-[#78716C] dark:text-[#7D7D85]"
                        strokeWidth={1.5}
                      />
                    </div>
                    <p className="mt-1 text-xs text-[#57534E] dark:text-[#A1A1A8]">
                      {topic.whyItMatters}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          )}

          {data.practicePrompt && (
            <div className="rounded-xl border border-[#1C1917]/10 bg-[#FAF9F6] p-4 text-sm text-[#1C1917] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB]">
              <span className="font-medium">Self-check: </span>
              {data.practicePrompt}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
