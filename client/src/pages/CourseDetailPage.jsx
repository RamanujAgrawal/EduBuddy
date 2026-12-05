import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Layers,
  Loader2,
  MessageSquareText,
  PlayCircle,
} from 'lucide-react';
import { api, getAuthHeaders } from '../lib/api';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import { CourseDetailSkeleton } from '../components/Skeletons';

export default function CourseDetailPage({ clerkEnabled }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openModules, setOpenModules] = useState({});

  useDocumentTitle(course?.title || 'Course Overview');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/courses/${id}`)
      .then((res) => {
        setCourse(res.data.course);
        const firstModId = res.data.course?.modules?.[0]?._id;
        if (firstModId) setOpenModules({ [firstModId]: true });
      })
      .catch((err) => setError(err.response?.data?.error || 'Course not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <CourseDetailSkeleton />;
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          {error || 'Course not found'}
        </h2>
        <Link
          to="/courses"
          className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} /> Back to Catalog
        </Link>
      </div>
    );
  }

  const toggleModule = (modId) => {
    setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/courses"
        className="mb-6 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} /> Back to Course Catalog
      </Link>

      {/* Overview Card */}
      <div className="grid gap-8 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 lg:grid-cols-3 lg:p-8 dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
              {course.category}
            </span>
            <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
              {course.difficulty}
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F8FAFC]">
            {course.title}
          </h1>
          <p className="text-sm leading-[1.65] text-[#475569] sm:text-base dark:text-[#94A3B8]">
            {course.description}
          </p>

          <div className="flex flex-wrap items-center gap-5 pt-2 text-sm text-[#475569] dark:text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-4 w-4" strokeWidth={1.75} /> {course.modules?.length || 0} Modules
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" strokeWidth={1.75} /> {course.totalLessons || 0} Lessons
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" strokeWidth={1.75} /> ~{course.estimatedHours} Hours
            </span>
          </div>

          {course.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {course.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Enrollment Card */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 dark:border-[#1F2937] dark:bg-[#0B0F19]">
          <div>
            {course.thumbnail && (
              <div className="mb-4 aspect-video w-full overflow-hidden rounded-lg border border-[#E2E8F0] dark:border-[#1F2937]">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
              Instructor
            </p>
            <p className="mt-1 text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {course.instructor?.name}
            </p>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              {course.instructor?.title}
            </p>

            <div className="mt-4 space-y-2 border-t border-[#E2E8F0] pt-4 text-xs text-[#475569] dark:border-[#1F2937] dark:text-[#94A3B8]">
              <div className="flex items-center gap-2">
                <MessageSquareText className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>Embedded Lesson Tutor</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
                <span>Practice Quizzes &amp; Automated Grading</span>
              </div>
            </div>
          </div>

          <div className="mt-6">
            {clerkEnabled ? (
              <EnrollAction courseId={course._id} courseTitle={course.title} navigate={navigate} />
            ) : (
              <Link
                to="/sign-in"
                className="flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#2563EB] py-3 text-center text-sm font-semibold text-white"
              >
                Sign In to Enroll
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Syllabus Accordion */}
      <div className="mt-10">
        <h2 className="mb-4 text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl dark:text-[#F8FAFC]">
          Course Syllabus
        </h2>
        <div className="space-y-3">
          {(course.modules || []).map((mod, mIdx) => {
            const isOpen = !!openModules[mod._id];
            return (
              <div
                key={mod._id}
                className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs dark:border-[#1F2937] dark:bg-[#111827]"
              >
                <button
                  type="button"
                  onClick={() => toggleModule(mod._id)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
                      Module {mIdx + 1} · {mod.lessons?.length || 0} Lessons
                    </p>
                    <h3 className="mt-0.5 text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {mod.title}
                    </h3>
                    {mod.description && (
                      <p className="mt-0.5 text-sm text-[#475569] dark:text-[#94A3B8]">
                        {mod.description}
                      </p>
                    )}
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-[#475569] dark:text-[#94A3B8]" strokeWidth={1.75} />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-[#475569] dark:text-[#94A3B8]" strokeWidth={1.75} />
                  )}
                </button>

                {isOpen && (
                  <div className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0] bg-[#F8FAFC] dark:divide-[#1F2937] dark:border-[#1F2937] dark:bg-[#0B0F19]">
                    {(mod.lessons || []).map((lesson, lIdx) => (
                      <div
                        key={lesson._id}
                        className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <PlayCircle className="h-4 w-4 shrink-0 text-[#475569] dark:text-[#94A3B8]" strokeWidth={1.75} />
                          <span className="truncate font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                            {mIdx + 1}.{lIdx + 1} {lesson.title}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs text-[#475569] dark:text-[#94A3B8]">
                          {lesson.durationMinutes} min
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function EnrollAction({ courseId, courseTitle, navigate }) {
  const { isSignedIn, getToken } = useAuth();
  const { showToast } = useToast();
  const [enrolling, setEnrolling] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  const handleEnrollOrStart = async () => {
    if (!isSignedIn) {
      navigate('/sign-in');
      return;
    }

    setEnrolling(true);
    setErrMsg('');
    try {
      const headers = await getAuthHeaders(getToken);
      await api.post(`/courses/${courseId}/enroll`, {}, { headers });
      showToast(`Enrolled in ${courseTitle}`);
      navigate(`/learn/${courseId}`);
    } catch (err) {
      const msg = err.response?.data?.error || 'Could not enroll right now.';
      setErrMsg(msg);
      showToast(msg, 'error');
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleEnrollOrStart}
        disabled={enrolling}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8] disabled:opacity-60"
      >
        {enrolling ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
            Opening Course...
          </>
        ) : (
          <>
            <PlayCircle className="h-4 w-4" strokeWidth={1.75} />
            {isSignedIn ? 'Enroll & Start Learning' : 'Sign In to Start'}
          </>
        )}
      </button>
      {errMsg && <p className="text-xs text-rose-600 dark:text-rose-400">{errMsg}</p>}
    </div>
  );
}
