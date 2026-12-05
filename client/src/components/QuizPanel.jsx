import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  HelpCircle,
  Loader2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { api, getAuthHeaders } from '../lib/api';
import { useToast } from '../context/ToastContext';

export default function QuizPanel({ courseId, lesson, moduleId, onQuizSubmitted }) {
  const { getToken } = useAuth();
  const { showToast } = useToast();
  const [numQuestions, setNumQuestions] = useState(6);
  const [difficulty, setDifficulty] = useState('Medium');
  const [quiz, setQuiz] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const headers = await getAuthHeaders(getToken);
        const { data } = await api.get('/users/profile', { headers });
        if (active && data?.preferences?.quizDifficulty) {
          setDifficulty(data.preferences.quizDifficulty);
        }
      } catch {
        // Fallback to Medium
      }
    })();
    return () => {
      active = false;
    };
  }, [getToken]);

  const handleGenerate = async () => {
    if (!lesson?._id) return;
    setGenerating(true);
    setError('');
    setResult(null);
    setSelectedAnswers({});

    try {
      const headers = await getAuthHeaders(getToken);
      const { data } = await api.post(
        '/ai/generate-quiz',
        {
          courseId,
          lessonId: lesson._id,
          numQuestions,
          difficulty,
        },
        { headers }
      );
      setQuiz(data);
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to generate quiz. Please try again.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async () => {
    if (!quiz?.questions?.length) return;
    setSubmitting(true);
    setError('');

    try {
      const headers = await getAuthHeaders(getToken);
      const { data } = await api.post(
        '/ai/submit-quiz',
        {
          courseId,
          lessonId: lesson._id,
          lessonTitle: lesson.title,
          moduleId: moduleId || quiz.moduleId,
          questions: quiz.questions,
          selectedAnswers,
        },
        { headers }
      );
      setResult(data);
      showToast(`Quiz submitted (${data.percentage}%)`);
      if (onQuizSubmitted) onQuizSubmitted(data);
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to submit quiz.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalCount = quiz?.questions?.length || 0;

  return (
    <div className="space-y-5">
      {/* Generator Controls */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
              Practice Quiz
            </p>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              {lesson?.title}
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
              Generate custom multiple-choice questions grounded in this lesson.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={numQuestions}
              onChange={(e) => setNumQuestions(Number(e.target.value))}
              aria-label="Number of questions"
              className="min-h-[44px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-base font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none sm:text-sm dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
            >
              {[5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  {n} Questions
                </option>
              ))}
            </select>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              aria-label="Quiz difficulty"
              className="min-h-[44px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-base font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none sm:text-sm dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8] disabled:opacity-60 sm:w-auto"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                  Generating...
                </>
              ) : quiz ? (
                <>
                  <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
                  Regenerate Quiz
                </>
              ) : (
                <>
                  <ClipboardCheck className="h-4 w-4" strokeWidth={1.75} />
                  Start Practice Quiz
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}
      </div>

      {/* Empty State */}
      {!quiz && !generating && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-white px-6 py-14 text-center dark:border-[#1F2937] dark:bg-[#111827]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
            <HelpCircle className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h4 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Ready to test your knowledge?
          </h4>
          <p className="mt-1 max-w-md text-sm text-[#475569] dark:text-[#94A3B8]">
            Select your preferred length and difficulty above, then tap{' '}
            <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Start Practice Quiz</strong>.
          </p>
        </div>
      )}

      {/* Score Summary Banner */}
      {result && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-[#1F2937] dark:bg-[#111827]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
              <Award className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <h4 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Score: {result.score} / {result.totalQuestions} ({result.percentage}%)
              </h4>
              <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
                Your score has been saved to your dashboard and progress record.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-sm font-semibold text-[#0F172A] transition hover:bg-slate-100 dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
            Try New Quiz
          </button>
        </div>
      )}

      {/* Questions List */}
      {quiz?.questions && (
        <div className="space-y-4">
          {quiz.questions.map((q, qIndex) => {
            const evaluated = result?.results?.[qIndex];
            const selected = selectedAnswers[qIndex];

            return (
              <div
                key={qIndex}
                className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#1F2937] dark:bg-[#111827]"
              >
                <div className="mb-3.5 flex items-start justify-between gap-3">
                  <h4 className="text-base font-semibold leading-snug text-[#0F172A] dark:text-[#F8FAFC]">
                    <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold text-[#2563EB] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-blue-400">
                      {qIndex + 1}
                    </span>
                    {q.question}
                  </h4>
                  {evaluated && (
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                        evaluated.isCorrect
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {evaluated.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} /> Incorrect
                        </>
                      )}
                    </span>
                  )}
                </div>

                {/* Stacked Tappable Option Cards */}
                <div className="space-y-2.5">
                  {q.options.map((opt, optIndex) => {
                    const isSelected = selected === optIndex;
                    const isCorrectOption = evaluated && evaluated.correctIndex === optIndex;
                    const isWrongSelection =
                      evaluated && isSelected && evaluated.correctIndex !== optIndex;

                    let optionStyle =
                      'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-slate-300 dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC] dark:hover:border-slate-700';
                    if (!evaluated && isSelected) {
                      optionStyle =
                        'border-[#2563EB] bg-blue-50/70 text-[#0F172A] ring-1 ring-[#2563EB] dark:border-blue-500 dark:bg-blue-950/50 dark:text-[#F8FAFC]';
                    } else if (isCorrectOption) {
                      optionStyle =
                        'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-200';
                    } else if (isWrongSelection) {
                      optionStyle =
                        'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-200';
                    }

                    return (
                      <button
                        key={optIndex}
                        type="button"
                        disabled={Boolean(result)}
                        onClick={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optIndex }))
                        }
                        className={`flex min-h-[52px] w-full items-center gap-3.5 rounded-lg border px-4 py-3.5 text-left text-sm transition active:scale-[0.99] ${optionStyle}`}
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-xs font-semibold">
                          {String.fromCharCode(65 + optIndex)}
                        </span>
                        <span className="flex-1 leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {evaluated && (
                  <div className="mt-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-sm text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
                    <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      Explanation:{' '}
                    </span>
                    {evaluated.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {/* Sticky Bottom Submit Bar */}
          {!result && (
            <div className="sticky bottom-20 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white/95 p-4 shadow-sm backdrop-blur-md md:bottom-4 dark:border-[#1F2937] dark:bg-[#111827]/95">
              <span className="text-sm text-[#475569] dark:text-[#94A3B8]">
                Answered <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{answeredCount}</strong> of{' '}
                <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{totalCount}</strong>
              </span>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || answeredCount < totalCount}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                    Grading...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                    Submit Quiz
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
