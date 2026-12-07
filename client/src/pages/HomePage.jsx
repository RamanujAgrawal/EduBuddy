import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClerkLoaded, ClerkLoading, Show } from '@clerk/react';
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
    desc: 'Ask questions inside any module and receive answers grounded in the active lesson text and code.',
  },
  {
    icon: ClipboardCheck,
    title: 'Practice Quizzes',
    desc: 'Generate five to ten multiple-choice questions per lesson with explanations saved to your record.',
  },
  {
    icon: Code2,
    title: 'Automated Grading',
    desc: 'Submit code or written solutions to module challenges for immediate rubric-aligned feedback.',
  },
  {
    icon: BarChart3,
    title: 'Progress Analytics',
    desc: 'Track lesson completion, quiz accuracy, and study activity in one student dashboard.',
  },
];

export default function HomePage({ clerkEnabled }) {
  useDocumentTitle('');
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/courses')
      .then((res) => {
        if (active) setFeaturedCourses((res.data.courses || []).slice(0, 3));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCoursesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Split Hero Section */}
      <section className="border-b border-[#1C1917]/10 bg-white dark:border-white/[0.08] dark:bg-[#18181B]">
        <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-6">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-blue-400">
                Curriculum &amp; Study Workspace
              </p>
              <h1 className="mt-3 font-display text-[36px] font-semibold leading-[1.06] tracking-[-0.025em] text-[#1C1917] sm:text-[52px] dark:text-[#EDEDEB]">
                Master Real-World Engineering with{' '}
                <span className="text-[#1D4ED8] dark:text-blue-400">
                  Structured Practice &amp; Guided Study
                </span>
              </h1>
              <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-[#57534E] sm:text-lg dark:text-[#A1A1A8]">
                Read focused engineering lessons, test recall with instant practice quizzes, and
                submit hands-on labs for rubric feedback—all in one quiet workspace.
              </p>

              <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/courses"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 ease-out hover:bg-[#1E40AF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/40 dark:bg-[#EDEDEB] dark:text-[#121214] dark:hover:bg-white"
                >
                  Explore courses
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>

                {clerkEnabled ? (
                  <>
                    <ClerkLoading>
                      <Link
                        to="/sign-in"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#1C1917]/15 bg-[#FAF9F6] px-5 py-2.5 text-sm font-medium text-[#1C1917] dark:border-white/[0.1] dark:bg-[#232327] dark:text-[#EDEDEB]"
                      >
                        Go to dashboard
                      </Link>
                    </ClerkLoading>
                    <ClerkLoaded>
                      <Show when="signed-in">
                        <Link
                          to="/dashboard"
                          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#1C1917]/15 bg-[#FAF9F6] px-5 py-2.5 text-sm font-medium text-[#1C1917] transition-colors duration-150 ease-out hover:bg-[#EFECE6] dark:border-white/[0.1] dark:bg-[#232327] dark:text-[#EDEDEB] dark:hover:bg-[#2d2d32]"
                        >
                          Go to dashboard
                        </Link>
                      </Show>
                      <Show when="signed-out">
                        <Link
                          to="/sign-in"
                          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#1C1917]/15 bg-[#FAF9F6] px-5 py-2.5 text-sm font-medium text-[#1C1917] transition-colors duration-150 ease-out hover:bg-[#EFECE6] dark:border-white/[0.1] dark:bg-[#232327] dark:text-[#EDEDEB] dark:hover:bg-[#2d2d32]"
                        >
                          Go to dashboard
                        </Link>
                      </Show>
                    </ClerkLoaded>
                  </>
                ) : (
                  <Link
                    to="/courses"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#1C1917]/15 bg-[#FAF9F6] px-5 py-2.5 text-sm font-medium text-[#1C1917] dark:border-white/[0.1] dark:bg-[#232327] dark:text-[#EDEDEB]"
                  >
                    Browse catalog
                  </Link>
                )}
              </div>
            </div>

            {/* Right Framed Workbook Preview Card */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[#1C1917]/10 bg-[#F7F5F0] p-3 shadow-sm sm:p-4 dark:border-white/[0.08] dark:bg-[#121214]">
                <div className="overflow-hidden rounded-xl border border-[#1C1917]/10 bg-white dark:border-white/[0.08] dark:bg-[#18181B]">
                  {/* Window Header */}
                  <div className="flex items-center justify-between border-b border-[#1C1917]/10 px-4 py-3 dark:border-white/[0.08]">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D6D3CD] dark:bg-[#3F3F46]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D6D3CD] dark:bg-[#3F3F46]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D6D3CD] dark:bg-[#3F3F46]" />
                      <span className="ml-2 text-xs font-medium text-[#57534E] dark:text-[#A1A1A8]">
                        Data Structures &amp; Algorithms
                      </span>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-[#1D4ED8] dark:text-blue-400">
                      75% complete
                    </span>
                  </div>

                  {/* Thin Progress Bar */}
                  <div className="h-1 w-full bg-[#EFECE6] dark:bg-[#232327]">
                    <div className="h-full w-3/4 bg-[#1D4ED8] dark:bg-blue-400" />
                  </div>

                  {/* Preview Body */}
                  <div className="grid gap-4 p-4 sm:grid-cols-5 sm:p-5">
                    {/* Mini Syllabus with monospaced indices */}
                    <div className="space-y-2 sm:col-span-2">
                      <p className="text-xs font-medium text-[#78716C] dark:text-[#7D7D85]">
                        Module 01
                      </p>
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[#57534E] dark:text-[#A1A1A8]">
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-[#16A34A] dark:text-[#4CC38A]"
                            strokeWidth={1.5}
                          />
                          <span className="font-mono tabular-nums text-[#78716C] dark:text-[#7D7D85]">
                            1.1
                          </span>
                          <span className="truncate">Big-O notation</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg border-l-2 border-[#1D4ED8] bg-[#F7F5F0] px-2 py-1.5 font-medium text-[#1C1917] dark:border-blue-400 dark:bg-[#232327] dark:text-[#EDEDEB]">
                          <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                            <span className="h-2 w-2 rounded-full bg-[#1D4ED8] dark:bg-blue-400" />
                          </span>
                          <span className="font-mono tabular-nums text-[#1D4ED8] dark:text-blue-400">
                            1.2
                          </span>
                          <span className="truncate">Sliding window</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[#57534E] dark:text-[#A1A1A8]">
                          <Circle
                            className="h-3.5 w-3.5 shrink-0 text-[#D6D3CD] dark:text-[#3F3F46]"
                            strokeWidth={1.5}
                          />
                          <span className="font-mono tabular-nums text-[#78716C] dark:text-[#7D7D85]">
                            1.3
                          </span>
                          <span className="truncate">BFS &amp; DFS</span>
                        </div>
                      </div>
                    </div>

                    {/* Mini Lesson + Code Snippet + Tutor Note */}
                    <div className="space-y-3 border-t border-[#1C1917]/10 pt-3 sm:col-span-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0 dark:border-white/[0.08]">
                      <div>
                        <p className="text-xs font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                          Sliding window &amp; two pointers
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#57534E] dark:text-[#A1A1A8]">
                          Maintain a contiguous window in linear time by shifting bounds once.
                        </p>
                      </div>
                      <div className="overflow-x-auto rounded-lg border border-white/[0.08] bg-[#121214] p-3 font-mono text-xs leading-relaxed text-[#EDEDEB]">
                        <div className="whitespace-nowrap">
                          <span className="text-blue-400">for</span> (let i = 0; i &lt; n; i++) {'{'}
                        </div>
                        <div className="whitespace-nowrap pl-3 text-[#A1A1A8]">
                          sum += nums[i] - nums[i - k];
                        </div>
                        <div>{'}'}</div>
                      </div>
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-3 py-2 text-xs dark:border-white/[0.08] dark:bg-[#232327]">
                        <span className="truncate text-[#57534E] dark:text-[#A1A1A8]">
                          Practice quiz · <span className="font-mono tabular-nums">6</span> questions
                        </span>
                        <span className="shrink-0 font-medium text-[#1D4ED8] dark:text-blue-400">
                          Ready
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
      <section className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#1C1917] sm:text-3xl dark:text-[#EDEDEB]">
            Built for Steady Technical Study
          </h2>
          <p className="mt-2 text-base text-[#57534E] dark:text-[#A1A1A8]">
            Every course combines structured reading with active recall and instant rubric
            evaluation.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-xl border border-[#1C1917]/10 bg-white p-6 shadow-xs dark:border-white/[0.08] dark:bg-[#18181B]"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#1C1917]/10 bg-[#F7F5F0] text-[#57534E] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#A1A1A8]">
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#EDEDEB]">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E] dark:text-[#A1A1A8]">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Courses Preview (with skeleton reservation during cold start) */}
      {(coursesLoading || featuredCourses.length > 0) && (
        <section className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#1C1917] dark:text-[#EDEDEB]">
                Featured Courses
              </h2>
              <p className="mt-1 text-sm text-[#57534E] dark:text-[#A1A1A8]">
                Start learning with structured modules, quizzes, and hands-on coding labs.
              </p>
            </div>
            <Link
              to="/courses"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#1D4ED8] transition-colors duration-150 ease-out hover:text-[#1E40AF] dark:text-blue-400"
            >
              Browse full catalog <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>

          {coursesLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-xl border border-[#1C1917]/10 bg-white dark:border-white/[0.08] dark:bg-[#18181B]"
                >
                  <div className="aspect-video w-full bg-[#EFECE6] dark:bg-[#232327]" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-24 rounded bg-[#EFECE6] dark:bg-[#232327]" />
                    <div className="h-5 w-3/4 rounded bg-[#EFECE6] dark:bg-[#232327]" />
                    <div className="h-10 w-full rounded bg-[#EFECE6] dark:bg-[#232327]" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCourses.map((course) => (
                <CourseCard key={course._id} course={course} actionLabel="Explore" />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
