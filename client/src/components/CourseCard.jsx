import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap } from 'lucide-react';

export default function CourseCard({
  course,
  to,
  actionLabel = 'View course',
  progressPercentage = null,
}) {
  const totalLessons =
    course.totalLessons ??
    (course.modules || []).reduce((acc, m) => acc + (m.lessons?.length || 0), 0);

  return (
    <Link
      to={to || `/courses/${course._id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#1C1917]/10 bg-white shadow-xs transition-[border-color,background-color] duration-150 ease-out hover:border-[#1C1917]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/40 dark:border-white/[0.08] dark:bg-[#18181B] dark:hover:border-white/20"
    >
      {/* 16:9 Cover Header (no zoom on hover) */}
      <div className="relative aspect-video w-full overflow-hidden border-b border-[#1C1917]/10 bg-[#EFECE6] dark:border-white/[0.08] dark:bg-[#232327]">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#78716C] dark:text-[#7D7D85]">
            <GraduationCap className="h-8 w-8" strokeWidth={1.5} />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div>
          <span className="inline-flex items-center rounded border border-[#1C1917]/10 bg-[#F7F5F0] px-2 py-0.5 text-xs font-normal text-[#57534E] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#A1A1A8]">
            {course.category}
          </span>

          <h3 className="mt-2.5 text-base font-semibold leading-snug text-[#1C1917] transition-colors duration-150 ease-out group-hover:text-[#1D4ED8] dark:text-[#EDEDEB] dark:group-hover:text-blue-400">
            {course.title}
          </h3>

          {/* Clamped strictly to 2 lines without flex-1 stretching */}
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#57534E] dark:text-[#A1A1A8]">
            {course.description}
          </p>
        </div>

        {/* Bottom group pushed down uniformly via mt-auto */}
        <div className="mt-auto pt-4">
          {progressPercentage !== null && (
            <div className="mb-4">
              <div className="mb-1.5 flex items-center justify-between text-xs tabular-nums">
                <span className="text-[#57534E] dark:text-[#A1A1A8]">Progress</span>
                <span className="font-medium text-[#1D4ED8] dark:text-blue-400">
                  {progressPercentage}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE6] dark:bg-[#232327]">
                <div
                  className="h-full origin-left rounded-full bg-[#1D4ED8] transition-transform duration-300 ease-out dark:bg-blue-400"
                  style={{ transform: `scaleX(${Math.max(0, Math.min(100, progressPercentage)) / 100})` }}
                />
              </div>
            </div>
          )}

          {/* Bottom Metadata Bar */}
          <div className="flex items-center justify-between gap-3 border-t border-[#1C1917]/10 pt-3.5 text-xs text-[#78716C] dark:border-white/[0.08] dark:text-[#7D7D85]">
            <span className="inline-flex items-center gap-2 font-mono tabular-nums">
              <BookOpen className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              {totalLessons} lessons · {course.difficulty}
            </span>
            <span className="font-medium text-[#1D4ED8] dark:text-blue-400">{actionLabel}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
