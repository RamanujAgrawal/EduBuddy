import { useState } from 'react';
import { useAuth } from '@clerk/react';
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  Play,
  RefreshCw,
  Send,
} from 'lucide-react';
import { api, getAuthHeaders } from '../lib/api';
import { useToast } from '../context/ToastContext';
import MarkdownRenderer from './MarkdownRenderer';

export default function AssignmentPanel({
  courseId,
  activeModule,
  pastSubmissions = [],
  onAssignmentEvaluated,
}) {
  const { getToken } = useAuth();
  const { showToast } = useToast();
  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState('');

  const moduleSubmissions = pastSubmissions.filter(
    (s) => String(s.moduleId) === String(activeModule?._id)
  );

  const handleGenerate = async () => {
    if (!activeModule?._id) return;
    setGenerating(true);
    setError('');
    setEvaluation(null);

    try {
      const headers = await getAuthHeaders(getToken);
      const { data } = await api.post(
        '/ai/generate-assignment',
        {
          courseId,
          moduleId: activeModule._id,
        },
        { headers }
      );
      setAssignment(data.assignment);
      setSubmission(data.assignment?.starterTemplate || '');
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to load assignment.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleEvaluate = async () => {
    if (!assignment || !submission.trim()) return;
    setEvaluating(true);
    setError('');

    try {
      const headers = await getAuthHeaders(getToken);
      const { data } = await api.post(
        '/ai/evaluate-assignment',
        {
          courseId,
          moduleId: activeModule._id,
          moduleTitle: activeModule.title,
          assignmentTitle: assignment.title,
          assignmentPrompt: assignment.scenario,
          rubric: assignment.rubric,
          submission,
        },
        { headers }
      );
      setEvaluation(data.evaluation);
      showToast(`Assignment graded (${data.evaluation?.rubricScore}/100)`);
      if (onAssignmentEvaluated) onAssignmentEvaluated(data);
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to evaluate assignment.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
              Hands-On Lab
            </p>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              {activeModule?.title}
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
              Complete a practical coding or architectural challenge with instant rubric grading.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8] disabled:opacity-60 sm:w-auto"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                Loading Challenge...
              </>
            ) : assignment ? (
              <>
                <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
                New Challenge
              </>
            ) : (
              <>
                <Play className="h-4 w-4" strokeWidth={1.75} />
                Start Challenge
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

      {/* Empty State */}
      {!assignment && !generating && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-white px-6 py-14 text-center dark:border-[#1F2937] dark:bg-[#111827]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
            <ClipboardList className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h4 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Apply what you learned
          </h4>
          <p className="mt-1 max-w-md text-sm text-[#475569] dark:text-[#94A3B8]">
            Tap <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Start Challenge</strong> to
            receive a practical module exercise with requirements, a rubric, and automated grading.
          </p>
        </div>
      )}

      {/* Generated Assignment & Submission Workspace */}
      {assignment && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-6 dark:border-[#1F2937] dark:bg-[#111827]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4 dark:border-[#1F2937]">
              <h4 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                {assignment.title}
              </h4>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.75} /> ~{assignment.estimatedMinutes} mins
              </span>
            </div>

            <MarkdownRenderer content={assignment.scenario} />

            {assignment.requirements?.length > 0 && (
              <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#1F2937] dark:bg-[#0B0F19]">
                <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  Requirements
                </h5>
                <ul className="space-y-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                  {assignment.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-blue-400"
                        strokeWidth={1.75}
                      />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {assignment.rubric?.length > 0 && (
              <div className="mt-4">
                <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  Grading Rubric (100 Points)
                </h5>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {assignment.rubric.map((r, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs dark:border-[#1F2937] dark:bg-[#0B0F19]"
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        <span>{r.criterion}</span>
                        <span className="shrink-0 text-[#2563EB] dark:text-blue-400">
                          {r.maxPoints} pts
                        </span>
                      </div>
                      <p className="mt-1 text-[#475569] dark:text-[#94A3B8]">{r.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Editor */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#1F2937] dark:bg-[#111827]">
            <label className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Your Solution (Code or Written Explanation)
            </label>
            <textarea
              rows={10}
              value={submission}
              onChange={(e) => setSubmission(e.target.value)}
              placeholder="Write your code, algorithm explanation, or architectural answer here..."
              className="w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] p-4 font-mono text-base text-slate-100 placeholder-slate-500 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
            />
          </div>

          {/* Sticky Bottom Submit Bar */}
          <div className="sticky bottom-20 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white/95 p-4 shadow-sm backdrop-blur-md md:bottom-4 dark:border-[#1F2937] dark:bg-[#111827]/95">
            <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
              {submission.trim().length} characters written
            </span>
            <button
              type="button"
              onClick={handleEvaluate}
              disabled={evaluating || !submission.trim()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {evaluating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                  Evaluating...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" strokeWidth={1.75} />
                  Submit for Instant Feedback
                </>
              )}
            </button>
          </div>

          {/* Evaluation Result */}
          {evaluation && (
            <div className="space-y-5 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 dark:border-[#1F2937] dark:bg-[#111827]">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4 dark:border-[#1F2937]">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                    <Award className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
                      Automated Grading &amp; Instant Feedback
                    </p>
                    <h4 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                      Score: {evaluation.rubricScore} / 100 — {evaluation.verdict}
                    </h4>
                  </div>
                </div>
              </div>

              <MarkdownRenderer content={evaluation.feedback} />

              <div className="grid gap-4 md:grid-cols-2">
                {evaluation.strengths?.length > 0 && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                    <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      Strengths
                    </h5>
                    <ul className="space-y-1.5 text-sm text-emerald-900 dark:text-emerald-200">
                      {evaluation.strengths.map((s, i) => (
                        <li key={i}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {evaluation.improvements?.length > 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
                    <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      Suggested Improvements
                    </h5>
                    <ul className="space-y-1.5 text-sm text-amber-900 dark:text-amber-200">
                      {evaluation.improvements.map((imp, i) => (
                        <li key={i}>• {imp}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {evaluation.criteriaBreakdown?.length > 0 && (
                <div>
                  <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                    Criteria Breakdown
                  </h5>
                  <div className="space-y-2">
                    {evaluation.criteriaBreakdown.map((c, i) => (
                      <div
                        key={i}
                        className="flex flex-col justify-between gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:flex-row sm:items-center dark:border-[#1F2937] dark:bg-[#0B0F19]"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                            {c.criterion}
                          </p>
                          <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{c.comment}</p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-[#2563EB] dark:text-blue-400">
                          {c.score} / {c.maxPoints}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Past Module Submissions */}
      {moduleSubmissions.length > 0 && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-[#1F2937] dark:bg-[#111827]">
          <h4 className="mb-3 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Previous Submissions for This Module
          </h4>
          <div className="space-y-2.5">
            {moduleSubmissions
              .slice()
              .reverse()
              .map((item, idx) => (
                <div
                  key={item._id || idx}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm dark:border-[#1F2937] dark:bg-[#0B0F19]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {item.promptTitle || 'Assignment'}
                    </p>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                      {new Date(item.submittedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#2563EB] dark:border-[#1F2937] dark:bg-[#111827] dark:text-blue-400">
                    {item.rubricScore} / 100
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
