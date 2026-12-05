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
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
              Study Guide
            </p>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              Study Notes &amp; Recommended Reading
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
              Structured takeaways, common pitfalls, and further reading tailored to your progress.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCurate}
            disabled={loading}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8] disabled:opacity-60 sm:w-auto"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                Loading Notes...
              </>
            ) : (
              <>
                <BookMarked className="h-4 w-4" strokeWidth={1.75} />
                {data ? 'Refresh Study Notes' : 'Load Study Notes'}
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}
      </div>

      {!data && !loading && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-white px-6 py-14 text-center dark:border-[#1F2937] dark:bg-[#111827]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
            <BookMarked className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h4 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Generate concise study notes
          </h4>
          <p className="mt-1 max-w-md text-sm text-[#475569] dark:text-[#94A3B8]">
            Tap <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Load Study Notes</strong> to
            review key takeaways, pitfalls, and recommended external topics for this lesson.
          </p>
        </div>
      )}

      {data && (
        <div className="space-y-5">
          {data.studyNotes && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-6 dark:border-[#1F2937] dark:bg-[#111827]">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                <BookMarked className="h-4 w-4 text-[#2563EB] dark:text-blue-400" strokeWidth={1.75} />
                Structured Study Notes
              </h4>
              <MarkdownRenderer content={data.studyNotes} compact />
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {data.keyTakeaways?.length > 0 && (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-[#1F2937] dark:bg-[#111827]">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  <Lightbulb className="h-4 w-4 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
                  Key Takeaways
                </h4>
                <ul className="space-y-2 text-sm text-[#475569] dark:text-[#94A3B8]">
                  {data.keyTakeaways.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {data.commonPitfalls?.length > 0 && (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-[#1F2937] dark:bg-[#111827]">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" strokeWidth={1.75} />
                  Common Pitfalls
                </h4>
                <ul className="space-y-2 text-sm text-[#475569] dark:text-[#94A3B8]">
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
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-[#1F2937] dark:bg-[#111827]">
              <h4 className="mb-3 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Recommended Reading Topics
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
                    className="flex min-h-[44px] flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition hover:border-slate-300 dark:border-[#1F2937] dark:bg-[#0B0F19] dark:hover:border-slate-700"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {topic.topic}
                      </p>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 text-[#475569] dark:text-[#94A3B8]"
                        strokeWidth={1.75}
                      />
                    </div>
                    <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                      {topic.whyItMatters}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          )}

          {data.practicePrompt && (
            <div className="rounded-xl border border-[#E2E8F0] bg-blue-50/60 p-4 text-sm text-[#0F172A] dark:border-[#1F2937] dark:bg-blue-950/30 dark:text-[#F8FAFC]">
              <span className="font-semibold">Quick Self-Check: </span>
              {data.practicePrompt}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
