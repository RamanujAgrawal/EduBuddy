import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/react';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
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
  useDocumentTitle('Dashboard');
  const { getToken } = useAuth();
  const { user: clerkUser } = useUser();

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

  const displayName = clerkUser?.firstName || data?.user?.name || 'Student';
  const latestProgress = progressList.find((p) => p.courseId) || null;
  const latestCourse = latestProgress?.courseId || null;
  const latestLessonTitle = latestCourse
    ? findLessonTitle(latestCourse, latestProgress.lastAccessedLessonId)
    : '';

  const statCards = [
    {
      label: 'Active Courses',
      value: progressList.length,
      icon: BookOpen,
    },
    {
      label: 'Lessons Completed',
      value: stats.totalLessonsCompleted || 0,
      icon: CheckCircle2,
    },
    {
      label: 'Average Quiz Score',
      value: `${stats.averageQuizScore || 0}%`,
      sub: `${stats.totalQuizzesTaken || 0} quizzes completed`,
      icon: Award,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]">
            Welcome back, {displayName}
          </h1>
          <p className="mt-1 text-sm text-[#475569] sm:text-base dark:text-[#94A3B8]">
            Pick up where you left off or review your progress across active courses.
          </p>
        </div>
        <Link
          to="/courses"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] shadow-xs transition hover:bg-[#F8FAFC] dark:border-[#1F2937] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
        >
          Browse Catalog <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Prominent Continue Learning Card */}
      {latestCourse && (
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 dark:border-[#1F2937] dark:bg-[#111827]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
                Continue Learning
              </p>
              <h2 className="truncate text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                {latestCourse.title}
              </h2>
              {latestLessonTitle && (
                <p className="truncate text-sm text-[#475569] dark:text-[#94A3B8]">
                  Current lesson: <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">{latestLessonTitle}</span>
                </p>
              )}

              <div className="max-w-md pt-2">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-[#475569] dark:text-[#94A3B8]">Course progress</span>
                  <span className="font-semibold text-[#2563EB] dark:text-blue-400">
                    {latestProgress.completionPercentage}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                    style={{ width: `${latestProgress.completionPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            <Link
              to={`/learn/${latestCourse._id}`}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8]"
            >
              <Play className="h-4 w-4 fill-current" strokeWidth={1.75} />
              Resume
            </Link>
          </div>
        </section>
      )}

      {/* Compact Stat Cards Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-[#1F2937] dark:bg-[#111827]"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  {card.label}
                </p>
                <Icon className="h-4 w-4 text-[#475569] dark:text-[#94A3B8]" strokeWidth={1.75} />
              </div>
              <p className="mt-2.5 text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                {card.value}
              </p>
              {card.sub && (
                <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">{card.sub}</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Enrolled Courses Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Enrolled Courses
          </h2>
        </div>

        {progressList.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-white px-6 py-14 text-center dark:border-[#1F2937] dark:bg-[#111827]">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
              <GraduationCap className="h-6 w-6" strokeWidth={1.75} />
            </div>
            <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              No enrolled courses yet
            </h3>
            <p className="mt-1 max-w-sm text-sm text-[#475569] dark:text-[#94A3B8]">
              Enroll in a course from the catalog to unlock structured lessons, quizzes, and progress
              tracking.
            </p>
            <Link
              to="/courses"
              className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
            >
              Browse Catalog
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

      {/* Quiz Analytics & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 lg:col-span-2 dark:border-[#1F2937] dark:bg-[#111827]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#475569] dark:text-[#94A3B8]" strokeWidth={1.75} />
              <h2 className="text-base font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                Quiz Performance
              </h2>
            </div>
            <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
              {quizHistory.length} attempts
            </span>
          </div>

          {quizHistory.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#475569] dark:text-[#94A3B8]">
              Complete a practice quiz inside any lesson to see your score history here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {quizHistory.slice(0, 6).map((q, idx) => (
                <div
                  key={q._id || idx}
                  className="flex flex-col gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-[#1F2937] dark:bg-[#0B0F19]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {q.lessonTitle || 'Practice Quiz'}
                    </p>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                      {q.courseTitle} · {new Date(q.takenAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#2563EB]"
                        style={{ width: `${q.percentage}%` }}
                      />
                    </div>
                    <span className="min-w-[4.5rem] text-right text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {q.score}/{q.totalQuestions} ({q.percentage}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="self-start rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 dark:border-[#1F2937] dark:bg-[#111827]">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#475569] dark:text-[#94A3B8]" strokeWidth={1.75} />
            <h2 className="text-base font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              Recent Activity
            </h2>
          </div>

          {recentActivity.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#475569] dark:text-[#94A3B8]">
              Completed lessons, quiz scores, and graded assignments will appear here.
            </p>
          ) : (
            <div className="space-y-3.5">
              {recentActivity.slice(0, 8).map((act, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 border-b border-[#E2E8F0] pb-3 last:border-0 last:pb-0 dark:border-[#1F2937]"
                >
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#2563EB]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {act.title}
                    </p>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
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
