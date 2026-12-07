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
      <div className="rounded-xl border border-[#1C1917]/10 bg-white p-4 shadow-xs sm:p-5 dark:border-white/[0.08] dark:bg-[#18181B]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400">
              Hands-on lab
            </p>
            <h3 className="mt-1 text-lg font-medium text-[#1C1917] dark:text-[#EDEDEB]">
              {activeModule?.title}
            </h3>
            <p className="text-sm text-[#57534E] dark:text-[#A1A1A8]">
              Complete a practical coding or architectural challenge with rubric grading
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 ease-out hover:bg-[#1E40AF] disabled:opacity-60 sm:w-auto dark:bg-[#EDEDEB] dark:text-[#121214] dark:hover:bg-white"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                Loading challenge
              </>
            ) : assignment ? (
              <>
                <RefreshCw className="h-4 w-4" strokeWidth={1.5} />
                New challenge
              </>
            ) : (
              <>
                <Play className="h-4 w-4" strokeWidth={1.5} />
                Start challenge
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

      {/* Empty State */}
      {!assignment && !generating && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#1C1917]/15 bg-white px-6 py-14 text-center dark:border-white/[0.12] dark:bg-[#18181B]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#1C1917]/10 bg-[#FAF9F6] text-[#78716C] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#7D7D85]">
            <ClipboardList className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h4 className="text-base font-medium text-[#1C1917] dark:text-[#EDEDEB]">
            Apply module concepts
          </h4>
          <p className="mt-1 max-w-md text-sm text-[#57534E] dark:text-[#A1A1A8]">
            Start a challenge above to receive a practical module exercise with requirements and a
            100-point rubric.
          </p>
        </div>
      )}

      {/* Generated Assignment & Submission Workspace */}
      {assignment && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#1C1917]/10 bg-white p-4 shadow-xs sm:p-6 dark:border-white/[0.08] dark:bg-[#18181B]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#1C1917]/10 pb-4 dark:border-white/[0.08]">
              <h4 className="text-xl font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                {assignment.title}
              </h4>
              <span className="inline-flex items-center gap-1.5 rounded border border-[#1C1917]/10 bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs tabular-nums text-[#57534E] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#A1A1A8]">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.5} /> ~{assignment.estimatedMinutes} min
              </span>
            </div>

            <MarkdownRenderer content={assignment.scenario} />

            {assignment.requirements?.length > 0 && (
              <div className="mt-5 rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] p-4 dark:border-white/[0.08] dark:bg-[#121214]">
                <h5 className="mb-2 text-xs font-medium text-[#57534E] dark:text-[#A1A1A8]">
                  Requirements
                </h5>
                <ul className="space-y-2 text-sm text-[#1C1917] dark:text-[#EDEDEB]">
                  {assignment.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-blue-400"
                        strokeWidth={1.5}
                      />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {assignment.rubric?.length > 0 && (
              <div className="mt-4">
                <h5 className="mb-2 text-xs font-medium text-[#57534E] dark:text-[#A1A1A8]">
                  Grading rubric (100 points)
                </h5>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {assignment.rubric.map((r, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] p-3 text-xs dark:border-white/[0.08] dark:bg-[#121214]"
                    >
                      <div className="flex items-center justify-between gap-2 font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                        <span>{r.criterion}</span>
                        <span className="shrink-0 font-mono tabular-nums text-[#1D4ED8] dark:text-blue-400">
                          {r.maxPoints} pts
                        </span>
                      </div>
                      <p className="mt-1 text-[#57534E] dark:text-[#A1A1A8]">{r.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Editor */}
          <div className="rounded-xl border border-[#1C1917]/10 bg-white p-4 shadow-xs sm:p-5 dark:border-white/[0.08] dark:bg-[#18181B]">
            <label className="mb-2 block text-sm font-medium text-[#1C1917] dark:text-[#EDEDEB]">
              Your solution
            </label>
            <textarea
              rows={10}
              value={submission}
              onChange={(e) => setSubmission(e.target.value)}
              placeholder="Write your code or explanation"
              className="w-full rounded-lg border border-white/[0.08] bg-[#121214] p-4 font-mono text-base text-[#EDEDEB] placeholder-[#7D7D85] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 sm:text-sm"
            />
          </div>

          {/* Sticky Bottom Submit Bar */}
          <div className="sticky bottom-20 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1C1917]/10 bg-white/95 p-4 shadow-sm backdrop-blur-md md:bottom-4 dark:border-white/[0.08] dark:bg-[#18181B]/95">
            <span className="font-mono text-xs tabular-nums text-[#57534E] dark:text-[#A1A1A8]">
              {submission.trim().length} characters
            </span>
            <button
              type="button"
              onClick={handleEvaluate}
              disabled={evaluating || !submission.trim()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 ease-out hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#EDEDEB] dark:text-[#121214]"
            >
              {evaluating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                  Evaluating
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" strokeWidth={1.5} />
                  Submit for instant feedback
                </>
              )}
            </button>
          </div>

          {/* Evaluation Result */}
          {evaluation && (
            <div className="space-y-5 rounded-xl border border-[#1C1917]/10 bg-white p-5 shadow-xs sm:p-6 dark:border-white/[0.08] dark:bg-[#18181B]">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1C1917]/10 pb-4 dark:border-white/[0.08]">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8] text-white dark:bg-[#232327] dark:text-[#EDEDEB]">
                    <Award className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400">
                      Automated grading
                    </p>
                    <h4 className="font-mono text-xl font-medium tabular-nums text-[#1C1917] dark:text-[#EDEDEB]">
                      {evaluation.rubricScore}/100 — {evaluation.verdict}
                    </h4>
                  </div>
                </div>
              </div>

              <MarkdownRenderer content={evaluation.feedback} />

              <div className="grid gap-4 md:grid-cols-2">
                {evaluation.strengths?.length > 0 && (
                  <div className="rounded-lg border border-[#16A34A]/20 bg-emerald-50/50 p-4 dark:border-[#4CC38A]/20 dark:bg-emerald-950/20">
                    <h5 className="mb-2 text-xs font-medium text-[#16A34A] dark:text-[#4CC38A]">
                      Strengths
                    </h5>
                    <ul className="space-y-1.5 text-sm text-[#1C1917] dark:text-[#EDEDEB]">
                      {evaluation.strengths.map((s, i) => (
                        <li key={i}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {evaluation.improvements?.length > 0 && (
                  <div className="rounded-lg border border-amber-500/20 bg-amber-50/50 p-4 dark:border-amber-400/20 dark:bg-amber-950/20">
                    <h5 className="mb-2 text-xs font-medium text-amber-800 dark:text-amber-300">
                      Suggested improvements
                    </h5>
                    <ul className="space-y-1.5 text-sm text-[#1C1917] dark:text-[#EDEDEB]">
                      {evaluation.improvements.map((imp, i) => (
                        <li key={i}>• {imp}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {evaluation.criteriaBreakdown?.length > 0 && (
                <div>
                  <h5 className="mb-2 text-xs font-medium text-[#57534E] dark:text-[#A1A1A8]">
                    Criteria breakdown
                  </h5>
                  <div className="space-y-2">
                    {evaluation.criteriaBreakdown.map((c, i) => (
                      <div
                        key={i}
                        className="flex flex-col justify-between gap-1 rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-4 py-3 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#121214]"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                            {c.criterion}
                          </p>
                          <p className="text-xs text-[#57534E] dark:text-[#A1A1A8]">{c.comment}</p>
                        </div>
                        <span className="shrink-0 font-mono text-sm font-medium tabular-nums text-[#1D4ED8] dark:text-blue-400">
                          {c.score}/{c.maxPoints}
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
        <div className="rounded-xl border border-[#1C1917]/10 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#18181B]">
          <h4 className="mb-3 text-sm font-medium text-[#1C1917] dark:text-[#EDEDEB]">
            Previous submissions for this module
          </h4>
          <div className="space-y-2">
            {moduleSubmissions
              .slice()
              .reverse()
              .map((item, idx) => (
                <div
                  key={item._id || idx}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-4 py-3 text-sm dark:border-white/[0.08] dark:bg-[#121214]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                      {item.promptTitle || 'Assignment'}
                    </p>
                    <p className="text-xs text-[#78716C] dark:text-[#7D7D85]">
                      {new Date(item.submittedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-[#1D4ED8] dark:text-blue-400">
                    {item.rubricScore}/100
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
