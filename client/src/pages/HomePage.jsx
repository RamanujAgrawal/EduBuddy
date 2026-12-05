import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Show } from '@clerk/react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Code2,
  MessageSquareText,
} from 'lucide-react';
import { api } from '../lib/api';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import CourseCard from '../components/CourseCard';

const FEATURES = [
  {
    icon: MessageSquareText,
    title: 'Lesson Tutor',
    desc: 'Interactive study assistant grounded directly in your active lesson notes and code examples.',
  },
  {
    icon: ClipboardCheck,
    title: 'Practice Quizzes',
    desc: 'Lesson-specific multiple-choice checks with instant grading and clear explanations.',
  },
  {
    icon: Code2,
    title: 'Automated Grading',
    desc: 'Solve hands-on module challenges and receive structured rubric feedback in seconds.',
  },
  {
    icon: BarChart3,
    title: 'Measurable Progress',
    desc: 'Track lesson completion, quiz accuracy, and study milestones in your Student Dashboard.',
  },
];

export default function HomePage({ clerkEnabled }) {
  useDocumentTitle('');
  const [featuredCourses, setFeaturedCourses] = useState([]);

  useEffect(() => {
    api
      .get('/courses')
      .then((res) => setFeaturedCourses((res.data.courses || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-16 pb-20">
      {/* Split Hero Section */}
      <section className="border-b border-[#E2E8F0] bg-white dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
                Interactive Learning Platform
              </p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl dark:text-[#F8FAFC]">
                Master real-world skills with structured courses, interactive practice, and instant
                feedback.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-[1.65] text-[#475569] sm:text-lg dark:text-[#94A3B8]">
                Build lasting technical fluency through curated engineering curricula, guided coding
                challenges, and real-time progress analytics.
              </p>

              <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/courses"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8]"
                >
                  Explore Courses
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>

                {clerkEnabled ? (
                  <>
                    <Show when="signed-in">
                      <Link
                        to="/dashboard"
                        className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
                      >
                        Go to Dashboard
                      </Link>
                    </Show>
                    <Show when="signed-out">
                      <Link
                        to="/sign-in"
                        className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
                      >
                        Go to Dashboard
                      </Link>
                    </Show>
                  </>
                ) : (
                  <Link
                    to="/courses"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
                  >
                    Browse Catalog
                  </Link>
                )}
              </div>
            </div>

            {/* Right Framed Course Player / Progress Preview Card */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 shadow-sm sm:p-4 dark:border-[#1F2937] dark:bg-[#0B0F19]">
                <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1F2937] dark:bg-[#111827]">
                  {/* Mock Window Header */}
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3 dark:border-[#1F2937]">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                      <span className="ml-2 text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                        Data Structures &amp; Algorithms
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                      75% Complete
                    </span>
                  </div>

                  {/* Thin Progress Bar */}
                  <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full w-3/4 bg-[#2563EB]" />
                  </div>

                  {/* Preview Body */}
                  <div className="grid gap-4 p-4 sm:grid-cols-5 sm:p-5">
                    {/* Mini Syllabus */}
                    <div className="space-y-2 sm:col-span-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                        Module 1
                      </p>
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[#475569] dark:text-[#94A3B8]">
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                            strokeWidth={1.75}
                          />
                          <span className="truncate">Big-O Notation</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-2 py-1.5 font-medium text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                          <span className="truncate">Sliding Window</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[#475569] dark:text-[#94A3B8]">
                          <Circle className="h-3.5 w-3.5 shrink-0 text-slate-300 dark:text-slate-600" strokeWidth={1.75} />
                          <span className="truncate">BFS &amp; DFS Graphs</span>
                        </div>
                      </div>
                    </div>

                    {/* Mini Lesson + Code Snippet */}
                    <div className="space-y-3 border-t border-[#E2E8F0] pt-3 sm:col-span-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0 dark:border-[#1F2937]">
                      <div>
                        <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          Sliding Window &amp; Two Pointers
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                          Maintain a dynamic window across contiguous arrays in linear time.
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#1F2937] bg-[#0B0F19] p-3 font-mono text-[11px] leading-relaxed text-slate-200">
                        <div>
                          <span className="text-blue-400">for</span> (let right = 0; right &lt; n; right++) {'{'}
                        </div>
                        <div className="pl-3 text-slate-400">windowSum += nums[right];</div>
                        <div>{'}'}</div>
                      </div>
                      <div className="flex items-center justify-between pt-1 text-[11px]">
                        <span className="font-medium text-[#475569] dark:text-[#94A3B8]">
                          Practice Quiz · 6 questions
                        </span>
                        <span className="rounded-md bg-[#2563EB] px-2.5 py-1 font-semibold text-white">
                          Resume
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]">
            Built for deep understanding
          </h2>
          <p className="mt-2 text-base text-[#475569] dark:text-[#94A3B8]">
            Every course combines clear technical reading with active recall and instant rubric
            evaluation.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition hover:border-slate-300 dark:border-[#1F2937] dark:bg-[#111827] dark:hover:border-slate-700"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="text-base font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Courses Preview */}
      {featuredCourses.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                Featured Courses
              </h2>
              <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
                Start learning with structured modules, quizzes, and hands-on coding labs.
              </p>
            </div>
            <Link
              to="/courses"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] dark:text-blue-400"
            >
              Browse full catalog <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course) => (
              <CourseCard key={course._id} course={course} actionLabel="Explore" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
