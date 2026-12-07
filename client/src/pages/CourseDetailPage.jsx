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

  useDocumentTitle(course?.title || 'Course overview');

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
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h2 className="text-xl font-medium text-[#1C1917] dark:text-[#EDEDEB]">
          {error || 'Course not found'}
        </h2>
        <Link
          to="/courses"
          className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#1D4ED8] dark:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} /> Back to catalog
        </Link>
      </div>
    );
  }

  const toggleModule = (modId) => {
    setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 lg:px-8">
      <Link
        to="/courses"
        className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#57534E] transition-colors duration-150 ease-out hover:text-[#1C1917] dark:text-[#A1A1A8] dark:hover:text-[#EDEDEB]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} /> Back to course catalog
      </Link>

      {/* Overview Card */}
      <div className="grid gap-8 rounded-2xl border border-[#1C1917]/10 bg-white p-5 shadow-xs sm:p-6 lg:grid-cols-3 lg:p-8 dark:border-white/[0.08] dark:bg-[#18181B]">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded border border-[#1C1917]/10 bg-[#FAF9F6] px-2.5 py-1 text-[#57534E] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#A1A1A8]">
              {course.category}
            </span>
            <span className="rounded border border-[#1C1917]/10 bg-[#FAF9F6] px-2.5 py-1 text-[#57534E] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#A1A1A8]">
              {course.difficulty}
            </span>
          </div>

          <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#1C1917] sm:text-4xl dark:text-[#EDEDEB]">
            {course.title}
          </h1>
          <p className="text-sm leading-relaxed text-[#57534E] sm:text-base dark:text-[#A1A1A8]">
            {course.description}
          </p>

          <div className="flex flex-wrap items-center gap-5 pt-2 font-mono text-xs tabular-nums text-[#57534E] dark:text-[#A1A1A8]">
            <span className="inline-flex items-center gap-2">
              <Layers className="h-4 w-4" strokeWidth={1.5} /> {course.modules?.length || 0} modules
            </span>
            <span className="inline-flex items-center gap-2">
              <BookOpen className="h-4 w-4" strokeWidth={1.5} /> {course.totalLessons || 0} lessons
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4" strokeWidth={1.5} /> ~{course.estimatedHours} hours
            </span>
          </div>

          {course.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {course.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-[#1C1917]/10 bg-[#FAF9F6] px-2.5 py-1 text-xs text-[#57534E] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#A1A1A8]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Enrollment Card */}
        <div className="flex flex-col justify-between rounded-xl border border-[#1C1917]/10 bg-[#FAF9F6] p-5 dark:border-white/[0.08] dark:bg-[#121214]">
          <div>
            {course.thumbnail && (
              <div className="mb-4 aspect-video w-full overflow-hidden rounded-lg border border-[#1C1917]/10 dark:border-white/[0.08]">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <p className="text-xs text-[#78716C] dark:text-[#7D7D85]">Instructor</p>
            <p className="mt-1 text-base font-medium text-[#1C1917] dark:text-[#EDEDEB]">
              {course.instructor?.name}
            </p>
            <p className="text-xs text-[#57534E] dark:text-[#A1A1A8]">
              {course.instructor?.title}
            </p>

            <div className="mt-4 space-y-2 border-t border-[#1C1917]/10 pt-4 text-xs text-[#57534E] dark:border-white/[0.08] dark:text-[#A1A1A8]">
              <div className="flex items-center gap-2">
                <MessageSquareText className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span>Embedded lesson tutor</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#16A34A] dark:text-[#4CC38A]"
                  strokeWidth={1.5}
                />
                <span>Practice quizzes &amp; automated grading</span>
              </div>
            </div>
          </div>

          <div className="mt-6">
            {clerkEnabled ? (
              <EnrollAction courseId={course._id} courseTitle={course.title} navigate={navigate} />
            ) : (
              <Link
                to="/sign-in"
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1D4ED8] py-2.5 text-center text-sm font-medium text-white"
              >
                Sign in to enroll
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Syllabus Accordion */}
      <div className="mt-10">
        <h2 className="mb-4 text-2xl font-medium text-[#1C1917] dark:text-[#EDEDEB]">
          Course syllabus
        </h2>
        <div className="space-y-3">
          {(course.modules || []).map((mod, mIdx) => {
            const isOpen = !!openModules[mod._id];
            return (
              <div
                key={mod._id}
                className="overflow-hidden rounded-xl border border-[#1C1917]/10 bg-white shadow-xs dark:border-white/[0.08] dark:bg-[#18181B]"
              >
                <button
                  type="button"
                  onClick={() => toggleModule(mod._id)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors duration-150 ease-out hover:bg-[#FAF9F6] dark:hover:bg-[#232327]/50"
                >
                  <div>
                    <p className="font-mono text-xs tabular-nums text-[#1D4ED8] dark:text-blue-400">
                      Module {String(mIdx + 1).padStart(2, '0')} · {mod.lessons?.length || 0} lessons
                    </p>
                    <h3 className="mt-0.5 text-base font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                      {mod.title}
                    </h3>
                    {mod.description && (
                      <p className="mt-0.5 text-sm text-[#57534E] dark:text-[#A1A1A8]">
                        {mod.description}
                      </p>
                    )}
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-[#78716C] dark:text-[#7D7D85]" strokeWidth={1.5} />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#78716C] dark:text-[#7D7D85]" strokeWidth={1.5} />
                  )}
                </button>

                {isOpen && (
                  <div className="divide-y divide-[#1C1917]/10 border-t border-[#1C1917]/10 bg-[#FAF9F6] dark:divide-white/[0.08] dark:border-white/[0.08] dark:bg-[#121214]">
                    {(mod.lessons || []).map((lesson, lIdx) => (
                      <div
                        key={lesson._id}
                        className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <PlayCircle className="h-4 w-4 shrink-0 text-[#78716C] dark:text-[#7D7D85]" strokeWidth={1.5} />
                          <span className="font-mono text-xs tabular-nums text-[#78716C] dark:text-[#7D7D85]">
                            {mIdx + 1}.{lIdx + 1}
                          </span>
                          <span className="truncate font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                            {lesson.title}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-xs tabular-nums text-[#78716C] dark:text-[#7D7D85]">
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
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 ease-out hover:bg-[#1E40AF] disabled:opacity-60 dark:bg-[#EDEDEB] dark:text-[#121214] dark:hover:bg-white"
      >
        {enrolling ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
            Opening course...
          </>
        ) : (
          <>
            <PlayCircle className="h-4 w-4" strokeWidth={1.5} />
            {isSignedIn ? 'Enroll and start learning' : 'Sign in to start'}
          </>
        )}
      </button>
      {errMsg && <p className="text-xs text-[#DC2626] dark:text-[#E5484D]">{errMsg}</p>}
    </div>
  );
}
