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
      <div className="rounded-xl border border-[#1C1917]/10 bg-white p-4 shadow-xs sm:p-5 dark:border-white/[0.08] dark:bg-[#18181B]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400">Practice quiz</p>
            <h3 className="mt-1 text-lg font-medium text-[#1C1917] dark:text-[#EDEDEB]">
              {lesson?.title}
            </h3>
            <p className="text-sm text-[#57534E] dark:text-[#A1A1A8]">
              Generate multiple-choice questions grounded in this lesson
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={numQuestions}
              onChange={(e) => setNumQuestions(Number(e.target.value))}
              aria-label="Number of questions"
              className="min-h-[44px] rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-3 py-2 text-base font-medium text-[#1C1917] focus:border-[#1D4ED8] focus:outline-none sm:text-sm dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB]"
            >
              {[5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  {n} questions
                </option>
              ))}
            </select>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              aria-label="Quiz difficulty"
              className="min-h-[44px] rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-3 py-2 text-base font-medium text-[#1C1917] focus:border-[#1D4ED8] focus:outline-none sm:text-sm dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB]"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors duration-150 ease-out hover:bg-[#1E40AF] disabled:opacity-60 sm:w-auto dark:bg-[#EDEDEB] dark:text-[#121214] dark:hover:bg-white"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                  Generating
                </>
              ) : quiz ? (
                <>
                  <RefreshCw className="h-4 w-4" strokeWidth={1.5} />
                  Regenerate quiz
                </>
              ) : (
                <>
                  <ClipboardCheck className="h-4 w-4" strokeWidth={1.5} />
                  Start practice quiz
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-[#DC2626]/20 bg-rose-50 px-4 py-3 text-sm text-[#DC2626] dark:border-[#E5484D]/30 dark:bg-rose-950/40 dark:text-[#E5484D]">
            {error}
          </div>
        )}
      </div>

      {/* Empty State */}
      {!quiz && !generating && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#1C1917]/15 bg-white px-6 py-14 text-center dark:border-white/[0.12] dark:bg-[#18181B]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#1C1917]/10 bg-[#FAF9F6] text-[#78716C] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#7D7D85]">
            <HelpCircle className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h4 className="text-base font-medium text-[#1C1917] dark:text-[#EDEDEB]">
            Check your understanding
          </h4>
          <p className="mt-1 max-w-md text-sm text-[#57534E] dark:text-[#A1A1A8]">
            Choose question count and difficulty above, then start a practice quiz for this lesson.
          </p>
        </div>
      )}

      {/* Score Summary Banner */}
      {result && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#1C1917]/10 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08] dark:bg-[#18181B]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8] text-white dark:bg-[#232327] dark:text-[#EDEDEB]">
              <Award className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <div>
              <h4 className="font-mono text-base font-medium tabular-nums text-[#1C1917] dark:text-[#EDEDEB]">
                Score: {result.score}/{result.totalQuestions} ({result.percentage}%)
              </h4>
              <p className="text-sm text-[#57534E] dark:text-[#A1A1A8]">
                Saved to your student dashboard and progress record
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#1C1917]/15 bg-[#FAF9F6] px-4 py-2 text-sm font-medium text-[#1C1917] transition-colors duration-150 ease-out hover:bg-[#EFECE6] dark:border-white/[0.1] dark:bg-[#232327] dark:text-[#EDEDEB]"
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.5} />
            Try new quiz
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
                className="rounded-xl border border-[#1C1917]/10 bg-white p-4 shadow-xs sm:p-5 dark:border-white/[0.08] dark:bg-[#18181B]"
              >
                <div className="mb-3.5 flex items-start justify-between gap-3">
                  <h4 className="text-base font-medium leading-snug text-[#1C1917] dark:text-[#EDEDEB]">
                    <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded border border-[#1C1917]/10 bg-[#FAF9F6] font-mono text-xs tabular-nums text-[#57534E] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#A1A1A8]">
                      {String(qIndex + 1).padStart(2, '0')}
                    </span>
                    {q.question}
                  </h4>
                  {evaluated && (
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 text-xs font-medium ${
                        evaluated.isCorrect
                          ? 'bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/50 dark:text-[#4CC38A]'
                          : 'bg-rose-50 text-[#DC2626] dark:bg-rose-950/50 dark:text-[#E5484D]'
                      }`}
                    >
                      {evaluated.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" strokeWidth={1.5} /> Incorrect
                        </>
                      )}
                    </span>
                  )}
                </div>

                {/* Stacked Tappable Option Cards */}
                <div className="space-y-2">
                  {q.options.map((opt, optIndex) => {
                    const isSelected = selected === optIndex;
                    const isCorrectOption = evaluated && evaluated.correctIndex === optIndex;
                    const isWrongSelection =
                      evaluated && isSelected && evaluated.correctIndex !== optIndex;

                    let optionStyle =
                      'border-[#1C1917]/10 bg-[#FAF9F6] text-[#1C1917] hover:border-[#1C1917]/25 dark:border-white/[0.08] dark:bg-[#121214] dark:text-[#EDEDEB] dark:hover:border-white/20';
                    if (!evaluated && isSelected) {
                      optionStyle =
                        'border-[#1D4ED8] bg-blue-50/70 text-[#1C1917] ring-1 ring-[#1D4ED8] dark:border-blue-400 dark:bg-blue-950/40 dark:text-[#EDEDEB]';
                    } else if (isCorrectOption) {
                      optionStyle =
                        'border-[#16A34A] bg-emerald-50/70 text-[#1C1917] dark:border-[#4CC38A] dark:bg-emerald-950/30 dark:text-[#EDEDEB]';
                    } else if (isWrongSelection) {
                      optionStyle =
                        'border-[#DC2626] bg-rose-50/70 text-[#1C1917] dark:border-[#E5484D] dark:bg-rose-950/30 dark:text-[#EDEDEB]';
                    }

                    return (
                      <button
                        key={optIndex}
                        type="button"
                        disabled={Boolean(result)}
                        onClick={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optIndex }))
                        }
                        className={`flex min-h-[48px] w-full items-center gap-3.5 rounded-lg border px-4 py-3 text-left text-sm transition-[border-color,background-color,transform] duration-150 ease-out active:scale-[0.99] ${optionStyle}`}
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current font-mono text-xs font-medium">
                          {String.fromCharCode(65 + optIndex)}
                        </span>
                        <span className="flex-1 leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {evaluated && (
                  <div className="mt-3.5 rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] p-3.5 text-sm text-[#57534E] dark:border-white/[0.08] dark:bg-[#121214] dark:text-[#A1A1A8]">
                    <span className="font-medium text-[#1C1917] dark:text-[#EDEDEB]">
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
            <div className="sticky bottom-20 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1C1917]/10 bg-white/95 p-4 shadow-sm backdrop-blur-md md:bottom-4 dark:border-white/[0.08] dark:bg-[#18181B]/95">
              <span className="font-mono text-sm tabular-nums text-[#57534E] dark:text-[#A1A1A8]">
                Answered <strong className="font-medium text-[#1C1917] dark:text-[#EDEDEB]">{answeredCount}</strong> of{' '}
                <strong className="font-medium text-[#1C1917] dark:text-[#EDEDEB]">{totalCount}</strong>
              </span>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || answeredCount < totalCount}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 ease-out hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#EDEDEB] dark:text-[#121214]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                    Grading
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                    Submit quiz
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
