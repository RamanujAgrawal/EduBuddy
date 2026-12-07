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
  const [activeTab, setActiveTab] = useState('lesson');
  const [syllabusOpen, setSyllabusOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [tutorOpen, setTutorOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );
  const [loading, setLoading] = useState(true);
  const [updatingProgress, setUpdatingProgress] = useState(false);
  const [error, setError] = useState('');

  useDocumentTitle(course?.title || 'Course player');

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

  const completionPct = progress?.completionPercentage || 0;

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
      {/* Top Course Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1C1917]/10 bg-white px-4 py-2.5 shadow-xs dark:border-white/[0.08] dark:bg-[#18181B]">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={() => setSyllabusOpen((v) => !v)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#1C1917]/10 text-[#57534E] transition-colors duration-150 ease-out hover:bg-[#EFECE6] hover:text-[#1C1917] dark:border-white/[0.08] dark:text-[#A1A1A8] dark:hover:bg-[#232327] dark:hover:text-[#EDEDEB]"
            title={syllabusOpen ? 'Hide curriculum' : 'Show curriculum'}
            aria-label={syllabusOpen ? 'Hide curriculum' : 'Show curriculum'}
          >
            {syllabusOpen ? (
              <PanelLeftClose className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <PanelLeftOpen className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
          <Link
            to="/dashboard"
            className="hidden min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#57534E] transition-colors duration-150 ease-out hover:text-[#1C1917] sm:inline-flex dark:text-[#A1A1A8] dark:hover:text-[#EDEDEB]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} /> Dashboard
          </Link>
          <span className="hidden text-[#D6D3CD] sm:inline dark:text-[#3F3F46]">/</span>
          <h1 className="truncate text-sm font-medium text-[#1C1917] sm:text-base dark:text-[#EDEDEB]">
            {course.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setTutorOpen((v) => !v)}
          className={`hidden min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 ease-out lg:inline-flex ${
            tutorOpen
              ? 'bg-[#1D4ED8] text-white dark:bg-[#EDEDEB] dark:text-[#121214]'
              : 'border border-[#1C1917]/10 bg-[#FAF9F6] text-[#1C1917] hover:bg-[#EFECE6] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB] dark:hover:bg-[#2c2c32]'
          }`}
        >
          <MessageSquareText className="h-4 w-4" strokeWidth={1.5} />
          <span>{tutorOpen ? 'Hide lesson tutor' : 'Lesson tutor'}</span>
        </button>
      </div>

      {/* Main Split-Pane Workspace */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left Curriculum Sidebar (fixed 240-280 feel, aligned rows) */}
        {syllabusOpen && (
          <aside className="rounded-xl border border-[#1C1917]/10 bg-white p-4 shadow-xs dark:border-white/[0.08] dark:bg-[#18181B] lg:sticky lg:top-20 lg:col-span-3 lg:max-h-[calc(100dvh-5.5rem)] lg:overflow-y-auto">
            <div className="mb-4 border-b border-[#1C1917]/10 pb-4 dark:border-white/[0.08]">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-[#57534E] dark:text-[#A1A1A8]">Curriculum</span>
                <span className="font-mono font-medium tabular-nums text-[#1D4ED8] dark:text-blue-400">
                  {completionPct}% ({completedSet.size}/{flattenedLessons.length})
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE6] dark:bg-[#232327]">
                <div
                  className="h-full origin-left rounded-full bg-[#1D4ED8] transition-transform duration-300 ease-out dark:bg-blue-400"
                  style={{
                    transform: `scaleX(${Math.max(0, Math.min(100, completionPct)) / 100})`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-5">
              {(course.modules || []).map((mod, mIdx) => (
                <div key={mod._id} className="space-y-1.5">
                  <p className="px-2 text-xs font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                    <span className="mr-1.5 font-mono tabular-nums text-[#78716C] dark:text-[#7D7D85]">
                      {String(mIdx + 1).padStart(2, '0')}
                    </span>
                    {mod.title}
                  </p>
                  <div className="space-y-1">
                    {(mod.lessons || []).map((lesson, lIdx) => {
                      const isActive = String(lesson._id) === String(activeLesson?._id);
                      const done = completedSet.has(String(lesson._id));
                      return (
                        <button
                          key={lesson._id}
                          type="button"
                          onClick={() => selectLesson(lesson._id)}
                          className={`flex min-h-[40px] w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors duration-150 ease-out ${
                            isActive
                              ? 'border-l-2 border-[#1D4ED8] bg-[#F7F5F0] font-medium text-[#1C1917] dark:border-blue-400 dark:bg-[#232327] dark:text-[#EDEDEB]'
                              : 'text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#1C1917] dark:text-[#A1A1A8] dark:hover:bg-[#232327]/50 dark:hover:text-[#EDEDEB]'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-[#16A34A] dark:text-[#4CC38A]"
                              strokeWidth={1.5}
                            />
                          ) : (
                            <Circle
                              className="h-4 w-4 shrink-0 text-[#D6D3CD] dark:text-[#3F3F46]"
                              strokeWidth={1.5}
                            />
                          )}
                          <span className="font-mono text-xs tabular-nums text-[#78716C] dark:text-[#7D7D85]">
                            {mIdx + 1}.{lIdx + 1}
                          </span>
                          <span className="flex-1 truncate">{lesson.title}</span>
                          <span className="font-mono text-xs tabular-nums text-[#78716C] dark:text-[#7D7D85]">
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
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#1C1917]/10 bg-white p-1.5 shadow-xs dark:border-white/[0.08] dark:bg-[#18181B]">
            {[
              { id: 'lesson', label: 'Lesson', icon: BookOpen },
              { id: 'quiz', label: 'Practice quiz', icon: HelpCircle },
              { id: 'assignment', label: 'Assignment', icon: Code2 },
              { id: 'notes', label: 'Study notes', icon: BookMarked },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-150 ease-out sm:flex-none sm:px-3.5 sm:text-sm ${
                    active
                      ? 'bg-[#1D4ED8] text-white dark:bg-[#EDEDEB] dark:text-[#121214]'
                      : 'text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#1C1917] dark:text-[#A1A1A8] dark:hover:bg-[#232327] dark:hover:text-[#EDEDEB]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeLesson && activeTab === 'lesson' && (
            <div className="min-w-0 rounded-xl border border-[#1C1917]/10 bg-white p-5 shadow-xs sm:p-8 dark:border-white/[0.08] dark:bg-[#18181B]">
              <div className="mx-auto max-w-3xl">
                <div className="mb-6 border-b border-[#1C1917]/10 pb-5 dark:border-white/[0.08]">
                  <p className="font-mono text-xs tabular-nums text-[#1D4ED8] dark:text-blue-400">
                    {activeLesson.label} · {activeLesson.moduleTitle}
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.015em] text-[#1C1917] sm:text-3xl dark:text-[#EDEDEB]">
                    {activeLesson.title}
                  </h2>
                </div>

                {/* Embedded Video */}
                {activeLesson.videoUrl && (
                  <div className="mb-6 aspect-video overflow-hidden rounded-xl border border-[#1C1917]/10 bg-[#121214] dark:border-white/[0.08]">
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
                        className="rounded border border-[#1C1917]/10 bg-[#FAF9F6] px-2.5 py-1 text-xs text-[#57534E] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#A1A1A8]"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                )}

                {/* Constrained Reading Body */}
                <MarkdownRenderer content={activeLesson.content} />

                {/* Dedicated Bottom Lesson Action Bar */}
                <div className="mt-10 flex flex-col gap-3 border-t border-[#1C1917]/10 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08]">
                  <button
                    type="button"
                    disabled={activeIndex <= 0}
                    onClick={() => selectLesson(flattenedLessons[activeIndex - 1]._id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#1C1917]/15 bg-[#FAF9F6] px-4 py-2 text-sm font-medium text-[#1C1917] transition-colors duration-150 ease-out hover:bg-[#EFECE6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/[0.1] dark:bg-[#232327] dark:text-[#EDEDEB]"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.5} /> Previous lesson
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleComplete}
                    disabled={updatingProgress}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-150 ease-out ${
                      isLessonCompleted
                        ? 'border border-[#16A34A]/30 bg-emerald-50 text-[#16A34A] dark:border-[#4CC38A]/30 dark:bg-emerald-950/40 dark:text-[#4CC38A]'
                        : 'border border-[#1C1917]/15 bg-[#FAF9F6] text-[#1C1917] hover:bg-[#EFECE6] dark:border-white/[0.1] dark:bg-[#232327] dark:text-[#EDEDEB]'
                    }`}
                  >
                    {updatingProgress ? (
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                    )}
                    {isLessonCompleted ? 'Completed' : 'Mark as complete'}
                  </button>

                  <button
                    type="button"
                    disabled={activeIndex < 0 || activeIndex >= flattenedLessons.length - 1}
                    onClick={() => selectLesson(flattenedLessons[activeIndex + 1]._id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#EDEDEB] dark:text-[#121214]"
                  >
                    Next lesson <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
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
          aria-label="Open lesson tutor"
          className="fixed bottom-20 right-4 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1D4ED8] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-transform duration-150 ease-out hover:bg-[#1E40AF] active:scale-[0.98] md:bottom-6 lg:hidden dark:bg-[#EDEDEB] dark:text-[#121214]"
        >
          <MessageSquareText className="h-4 w-4" strokeWidth={1.5} />
          <span>Lesson tutor</span>
        </button>
      )}
    </div>
  );
}
