import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  HelpCircle,
  Loader2,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { api, getAuthHeaders } from '../lib/api';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import MarkdownRenderer from '../components/MarkdownRenderer';
import AITutorSidebar from '../components/AITutorSidebar';
import QuizPanel from '../components/QuizPanel';
import AssignmentPanel from '../components/AssignmentPanel';
import CuratedResourcesPanel from '../components/CuratedResourcesPanel';
import { CoursePlayerSkeleton } from '../components/Skeletons';

export default function CoursePlayerPage() {
  const { courseId } = useParams();
  const { getToken } = useAuth();
  const { showToast } = useToast();

  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState('');
  const [activeTab, setActiveTab] = useState('lesson'); // 'lesson' | 'quiz' | 'assignment' | 'notes'
  const [syllabusOpen, setSyllabusOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [tutorOpen, setTutorOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );
  const [loading, setLoading] = useState(true);
  const [updatingProgress, setUpdatingProgress] = useState(false);
  const [error, setError] = useState('');

  useDocumentTitle(course?.title || 'Course Player');

  useEffect(() => {
    let active = true;
    async function loadCourseAndProgress() {
      setLoading(true);
      setError('');
      try {
        const headers = await getAuthHeaders(getToken);
        const [courseRes, progressRes] = await Promise.all([
          api.get(`/courses/${courseId}`),
          api.get(`/progress/${courseId}`, { headers }),
        ]);

        if (!active) return;
        const fetchedCourse = courseRes.data.course;
        const fetchedProgress = progressRes.data.progress;

        setCourse(fetchedCourse);
        setProgress(fetchedProgress);

        const defaultLesson =
          fetchedProgress?.lastAccessedLessonId ||
          fetchedCourse?.modules?.[0]?.lessons?.[0]?._id ||
          '';
        setActiveLessonId(String(defaultLesson));
      } catch (err) {
        if (active) setError(err.response?.data?.error || 'Failed to load course player.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCourseAndProgress();
    return () => {
      active = false;
    };
  }, [courseId, getToken]);

  const flattenedLessons = useMemo(() => {
    if (!course?.modules) return [];
    const list = [];
    course.modules.forEach((mod, mIdx) => {
      (mod.lessons || []).forEach((lesson, lIdx) => {
        list.push({
          ...lesson,
          moduleId: mod._id,
          moduleTitle: mod.title,
          moduleObj: mod,
          label: `${mIdx + 1}.${lIdx + 1}`,
        });
      });
    });
    return list;
  }, [course]);

  const activeIndex = flattenedLessons.findIndex(
    (l) => String(l._id) === String(activeLessonId)
  );
  const activeLesson =
    activeIndex >= 0 ? flattenedLessons[activeIndex] : flattenedLessons[0] || null;
  const completedSet = useMemo(
    () => new Set((progress?.completedLessons || []).map(String)),
    [progress]
  );
  const isLessonCompleted = activeLesson ? completedSet.has(String(activeLesson._id)) : false;

  const handleToggleComplete = async () => {
    if (!activeLesson || updatingProgress) return;
    setUpdatingProgress(true);
    const nextCompleted = !isLessonCompleted;
    try {
      const headers = await getAuthHeaders(getToken);
      const { data } = await api.post(
        '/progress/update',
        {
          courseId,
          lessonId: activeLesson._id,
          completed: nextCompleted,
        },
        { headers }
      );
      setProgress(data.progress);
      showToast(
        nextCompleted ? 'Lesson marked complete' : 'Lesson marked incomplete',
        nextCompleted ? 'success' : 'info'
      );
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to update progress.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setUpdatingProgress(false);
    }
  };

  const selectLesson = (lessonId) => {
    setActiveLessonId(String(lessonId));
    setActiveTab('lesson');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSyllabusOpen(false);
    }
  };

  if (loading) {
    return <CoursePlayerSkeleton />;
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

  const completionPct = progress?.completionPercentage || 0;

  return (
    <div className="mx-auto max-w-[1600px] px-3 py-4 sm:px-6 sm:py-5">
      {/* Top Course Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 shadow-xs dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSyllabusOpen((v) => !v)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:border-[#1F2937] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-[#F8FAFC]"
            title={syllabusOpen ? 'Hide curriculum' : 'Show curriculum'}
            aria-label={syllabusOpen ? 'Hide curriculum' : 'Show curriculum'}
          >
            {syllabusOpen ? (
              <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
          <Link
            to="/dashboard"
            className="hidden min-h-[44px] items-center gap-1 text-xs font-medium text-[#475569] hover:text-[#0F172A] sm:inline-flex dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} /> Dashboard
          </Link>
          <span className="hidden text-slate-300 sm:inline dark:text-slate-700">/</span>
          <h1 className="truncate text-sm font-semibold text-[#0F172A] sm:text-base dark:text-[#F8FAFC]">
            {course.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setTutorOpen((v) => !v)}
          className={`hidden min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition lg:inline-flex ${
            tutorOpen
              ? 'bg-[#2563EB] text-white'
              : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100 dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC] dark:hover:bg-slate-800'
          }`}
        >
          <MessageSquareText className="h-4 w-4" strokeWidth={1.75} />
          <span>{tutorOpen ? 'Hide Lesson Tutor' : 'Lesson Tutor'}</span>
        </button>
      </div>

      {/* Main Split-Pane Workspace */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left Curriculum Sidebar */}
        {syllabusOpen && (
          <aside className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs dark:border-[#1F2937] dark:bg-[#111827] lg:sticky lg:top-20 lg:col-span-3 lg:max-h-[calc(100dvh-5.5rem)] lg:overflow-y-auto">
            {/* Thin Course Progress Bar at Top */}
            <div className="mb-4 border-b border-[#E2E8F0] pb-4 dark:border-[#1F2937]">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  Curriculum
                </span>
                <span className="font-semibold text-[#2563EB] dark:text-blue-400">
                  {completionPct}% ({completedSet.size}/{flattenedLessons.length})
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-4">
              {(course.modules || []).map((mod, mIdx) => (
                <div key={mod._id} className="space-y-1">
                  <p className="px-2 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {mIdx + 1}. {mod.title}
                  </p>
                  <div className="space-y-1">
                    {(mod.lessons || []).map((lesson) => {
                      const isActive = String(lesson._id) === String(activeLesson?._id);
                      const done = completedSet.has(String(lesson._id));
                      return (
                        <button
                          key={lesson._id}
                          type="button"
                          onClick={() => selectLesson(lesson._id)}
                          className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                            isActive
                              ? 'bg-blue-50 font-semibold text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400'
                              : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800/60 dark:hover:text-[#F8FAFC]'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                              strokeWidth={1.75}
                            />
                          ) : (
                            <Circle
                              className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600"
                              strokeWidth={1.75}
                            />
                          )}
                          <span className="flex-1 truncate">{lesson.title}</span>
                          <span className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                            {lesson.durationMinutes}m
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* Center Lesson Workspace */}
        <main
          className={`min-w-0 space-y-5 ${
            syllabusOpen && tutorOpen
              ? 'lg:col-span-5'
              : syllabusOpen || tutorOpen
              ? 'lg:col-span-8'
              : 'lg:col-span-12'
          }`}
        >
          {/* Workspace Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-xs dark:border-[#1F2937] dark:bg-[#111827]">
            {[
              { id: 'lesson', label: 'Lesson', icon: BookOpen },
              { id: 'quiz', label: 'Practice Quiz', icon: HelpCircle },
              { id: 'assignment', label: 'Assignment', icon: Code2 },
              { id: 'notes', label: 'Study Notes', icon: BookMarked },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:flex-none sm:px-3.5 sm:text-sm ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeLesson && activeTab === 'lesson' && (
            <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-8 dark:border-[#1F2937] dark:bg-[#111827]">
              <div className="mx-auto max-w-3xl">
                <div className="mb-6 border-b border-[#E2E8F0] pb-5 dark:border-[#1F2937]">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
                    {activeLesson.moduleTitle}
                  </p>
                  <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]">
                    {activeLesson.title}
                  </h2>
                </div>

                {/* Embedded Video */}
                {activeLesson.videoUrl && (
                  <div className="mb-6 aspect-video overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0B0F19] dark:border-[#1F2937]">
                    <iframe
                      src={activeLesson.videoUrl}
                      title={activeLesson.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}

                {/* Key Concepts */}
                {activeLesson.keyConcepts?.length > 0 && (
                  <div className="mb-6 flex flex-wrap items-center gap-2">
                    {activeLesson.keyConcepts.map((concept) => (
                      <span
                        key={concept}
                        className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                )}

                {/* Constrained Reading Body */}
                <MarkdownRenderer content={activeLesson.content} />

                {/* Dedicated Bottom Lesson Action Bar */}
                <div className="mt-10 flex flex-col gap-3 border-t border-[#E2E8F0] pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-[#1F2937]">
                  <button
                    type="button"
                    disabled={activeIndex <= 0}
                    onClick={() => selectLesson(flattenedLessons[activeIndex - 1]._id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.75} /> Previous Lesson
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleComplete}
                    disabled={updatingProgress}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                      isLessonCompleted
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100 dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC] dark:hover:bg-slate-800'
                    }`}
                  >
                    {updatingProgress ? (
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                    )}
                    {isLessonCompleted ? 'Completed' : 'Mark as Complete'}
                  </button>

                  <button
                    type="button"
                    disabled={activeIndex < 0 || activeIndex >= flattenedLessons.length - 1}
                    onClick={() => selectLesson(flattenedLessons[activeIndex + 1]._id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next Lesson <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeLesson && activeTab === 'quiz' && (
            <QuizPanel
              courseId={courseId}
              lesson={activeLesson}
              moduleId={activeLesson.moduleId}
              onQuizSubmitted={(data) => {
                if (data.progress) setProgress(data.progress);
              }}
            />
          )}

          {activeLesson && activeTab === 'assignment' && (
            <AssignmentPanel
              courseId={courseId}
              activeModule={activeLesson.moduleObj}
              pastSubmissions={progress?.assignmentSubmissions || []}
              onAssignmentEvaluated={(data) => {
                if (data.progress) setProgress(data.progress);
              }}
            />
          )}

          {activeLesson && activeTab === 'notes' && (
            <CuratedResourcesPanel courseId={courseId} lesson={activeLesson} />
          )}
        </main>

        {/* Right Lesson Tutor (split-pane on lg+, slide-over drawer on < lg) */}
        <div className={tutorOpen ? 'lg:col-span-4' : ''}>
          <AITutorSidebar
            isOpen={tutorOpen}
            onClose={() => setTutorOpen(false)}
            courseId={courseId}
            courseTitle={course.title}
            lesson={activeLesson}
          />
        </div>
      </div>

      {/* Mobile / Tablet Floating Lesson Tutor Button (< lg) */}
      {!tutorOpen && (
        <button
          type="button"
          onClick={() => setTutorOpen(true)}
          aria-label="Open Lesson Tutor"
          className="fixed bottom-20 right-4 z-30 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8] active:scale-95 md:bottom-6 lg:hidden"
        >
          <MessageSquareText className="h-5 w-5" strokeWidth={1.75} />
          <span>Lesson Tutor</span>
        </button>
      )}
    </div>
  );
}
