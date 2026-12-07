import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import {
  Activity,
  ArrowRight,
  GraduationCap,
  Play,
  TrendingUp,
} from 'lucide-react';
import { api, getAuthHeaders } from '../lib/api';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { DashboardSkeleton } from '../components/Skeletons';
import CourseCard from '../components/CourseCard';

function findLessonTitle(course, lessonId) {
  if (!course?.modules) return '';
  for (const mod of course.modules) {
    for (const lesson of mod.lessons || []) {
      if (String(lesson._id) === String(lessonId)) {
        return lesson.title;
      }
    }
  }
  return course.modules?.[0]?.lessons?.[0]?.title || '';
}

export default function DashboardPage() {
  useDocumentTitle('Student dashboard');
  const { getToken } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const headers = await getAuthHeaders(getToken);
        const res = await api.get('/progress', { headers });
        if (active) setData(res.data);
      } catch (err) {
        if (active) setError(err.response?.data?.error || 'Failed to load dashboard data.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, [getToken]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const stats = data?.user?.learningStats || {};
  const progressList = data?.progressList || [];
  const recentActivity = data?.recentActivity || [];
  const quizHistory = data?.quizHistory || [];

  const latestProgress = progressList.find((p) => p.courseId) || null;
  const latestCourse = latestProgress?.courseId || null;
  const latestLessonTitle = latestCourse
    ? findLessonTitle(latestCourse, latestProgress.lastAccessedLessonId)
    : '';

  const statCards = [
    {
      label: 'Active courses',
      value: progressList.length,
      note: progressList.length === 1 ? '1 curriculum enrolled' : `${progressList.length} curricula enrolled`,
    },
    {
      label: 'Lessons completed',
      value: stats.totalLessonsCompleted || 0,
      note: 'Across all enrolled tracks',
    },
    {
      label: 'Average quiz score',
      value: `${stats.averageQuizScore || 0}%`,
      note: `${stats.totalQuizzesTaken || 0} quizzes graded`,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-8 lg:px-8">
      {/* Header (page name as title, no greeting) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#1C1917] dark:text-[#EDEDEB]">
            Student Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#57534E] dark:text-[#A1A1A8]">
            Active courses, lesson progress, and recent quiz results
          </p>
        </div>
        <Link
          to="/courses"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-lg border border-[#1C1917]/15 bg-white px-4 py-2 text-sm font-medium text-[#1C1917] shadow-xs transition-colors duration-150 ease-out hover:bg-[#EFECE6] dark:border-white/[0.1] dark:bg-[#18181B] dark:text-[#EDEDEB] dark:hover:bg-[#232327]"
        >
          Browse catalog <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-[#DC2626]/20 bg-rose-50 px-4 py-3 text-sm text-[#DC2626] dark:border-[#E5484D]/30 dark:bg-rose-950/40 dark:text-[#E5484D]">
          {error}
        </div>
      )}

      {/* Continue Learning Card */}
      {latestCourse && (
        <section className="rounded-xl border border-[#1C1917]/10 bg-white p-5 shadow-xs sm:p-6 dark:border-white/[0.08] dark:bg-[#18181B]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400">
                Continue learning
              </p>
              <h2 className="truncate text-xl font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                {latestCourse.title}
              </h2>
              {latestLessonTitle && (
                <p className="truncate text-sm text-[#57534E] dark:text-[#A1A1A8]">
                  Current lesson:{' '}
                  <span className="font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                    {latestLessonTitle}
                  </span>
                </p>
              )}

              <div className="max-w-md pt-2">
                <div className="mb-1.5 flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[#57534E] dark:text-[#A1A1A8]">Course progress</span>
                  <span className="font-mono font-medium text-[#1D4ED8] dark:text-blue-400">
                    {latestProgress.completionPercentage}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE6] dark:bg-[#232327]">
                  <div
                    className="h-full origin-left rounded-full bg-[#1D4ED8] transition-transform duration-300 ease-out dark:bg-blue-400"
                    style={{
                      transform: `scaleX(${Math.max(0, Math.min(100, latestProgress.completionPercentage)) / 100})`,
                    }}
                  />
                </div>
              </div>
            </div>

            <Link
              to={`/learn/${latestCourse._id}`}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 ease-out hover:bg-[#1E40AF] dark:bg-[#EDEDEB] dark:text-[#121214] dark:hover:bg-white"
            >
              <Play className="h-4 w-4 fill-current" strokeWidth={1.5} />
              Resume
            </Link>
          </div>
        </section>
      )}

      {/* Stat Cards: numbers, labels, and context only (no icons) */}
      <div className="grid gap-4 sm:grid-cols-3">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-[#1C1917]/10 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#18181B]"
          >
            <p className="text-xs font-medium text-[#57534E] dark:text-[#A1A1A8]">
              {card.label}
            </p>
            <p className="mt-2 font-mono text-3xl font-medium tabular-nums text-[#1C1917] dark:text-[#EDEDEB]">
              {card.value}
            </p>
            <p className="mt-1 text-xs tabular-nums text-[#78716C] dark:text-[#7D7D85]">
              {card.note}
            </p>
          </div>
        ))}
      </div>

      {/* Enrolled Courses Grid */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#EDEDEB]">
          Enrolled Courses
        </h2>

        {progressList.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#1C1917]/15 bg-white px-6 py-14 text-center dark:border-white/[0.12] dark:bg-[#18181B]">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#1C1917]/10 bg-[#FAF9F6] text-[#78716C] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#7D7D85]">
              <GraduationCap className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h3 className="text-base font-medium text-[#1C1917] dark:text-[#EDEDEB]">
              No enrolled courses yet
            </h3>
            <p className="mt-1 max-w-sm text-sm text-[#57534E] dark:text-[#A1A1A8]">
              Enroll in a course from the catalog to unlock structured lessons, quizzes, and progress
              tracking.
            </p>
            <Link
              to="/courses"
              className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-[#1E40AF] dark:bg-[#EDEDEB] dark:text-[#121214]"
            >
              Browse catalog
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {progressList.map((item) => {
              const course = item.courseId;
              if (!course) return null;
              return (
                <CourseCard
                  key={item._id}
                  course={course}
                  to={`/learn/${course._id}`}
                  progressPercentage={item.completionPercentage}
                  actionLabel={item.completionPercentage > 0 ? 'Continue' : 'Start'}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Asymmetric 8 / 4 Analytics & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#1C1917]/10 bg-white p-5 shadow-xs sm:p-6 lg:col-span-8 dark:border-white/[0.08] dark:bg-[#18181B]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#78716C] dark:text-[#7D7D85]" strokeWidth={1.5} />
              <h2 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#EDEDEB]">
                Quiz Performance
              </h2>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#78716C] dark:text-[#7D7D85]">
              {quizHistory.length} attempts
            </span>
          </div>

          {quizHistory.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#57534E] dark:text-[#A1A1A8]">
              Complete a practice quiz inside any lesson to see your score history here.
            </p>
          ) : (
            <div className="space-y-2">
              {quizHistory.slice(0, 6).map((q, idx) => (
                <div
                  key={q._id || idx}
                  className="flex flex-col gap-2 rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08] dark:bg-[#121214]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                      {q.lessonTitle || 'Practice quiz'}
                    </p>
                    <p className="text-xs text-[#57534E] dark:text-[#A1A1A8]">
                      {q.courseTitle} · {new Date(q.takenAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#EFECE6] dark:bg-[#232327]">
                      <div
                        className="h-full origin-left rounded-full bg-[#1D4ED8] dark:bg-blue-400"
                        style={{
                          transform: `scaleX(${Math.max(0, Math.min(100, q.percentage)) / 100})`,
                        }}
                      />
                    </div>
                    <span className="min-w-[5rem] text-right font-mono text-xs font-medium tabular-nums text-[#1C1917] dark:text-[#EDEDEB]">
                      {q.score}/{q.totalQuestions} ({q.percentage}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="self-start rounded-xl border border-[#1C1917]/10 bg-white p-5 shadow-xs sm:p-6 lg:col-span-4 dark:border-white/[0.08] dark:bg-[#18181B]">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#78716C] dark:text-[#7D7D85]" strokeWidth={1.5} />
            <h2 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#EDEDEB]">
              Recent Activity
            </h2>
          </div>

          {recentActivity.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#57534E] dark:text-[#A1A1A8]">
              Completed lessons, quiz scores, and graded assignments will appear here.
            </p>
          ) : (
            <div className="space-y-3">
              {recentActivity.slice(0, 8).map((act, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 border-b border-[#1C1917]/10 pb-3 last:border-0 last:pb-0 dark:border-white/[0.08]"
                >
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8] dark:bg-blue-400" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                      {act.title}
                    </p>
                    <p className="text-xs text-[#78716C] dark:text-[#7D7D85]">
                      {act.detail} · {new Date(act.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
