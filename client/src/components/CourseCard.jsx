import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap } from 'lucide-react';

export default function CourseCard({
  course,
  to,
  actionLabel = 'View Course',
  progressPercentage = null,
}) {
  const totalLessons =
    course.totalLessons ??
    (course.modules || []).reduce((acc, m) => acc + (m.lessons?.length || 0), 0);

  return (
    <Link
      to={to || `/courses/${course._id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs transition hover:border-slate-300 hover:shadow-sm dark:border-[#1F2937] dark:bg-[#111827] dark:hover:border-slate-700"
    >
      {/* 16:9 Cover Header */}
      <div className="relative aspect-video w-full overflow-hidden border-b border-[#E2E8F0] bg-slate-100 dark:border-[#1F2937] dark:bg-slate-800/60">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400 dark:text-slate-500">
            <GraduationCap className="h-10 w-10" strokeWidth={1.75} />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-[11px] font-medium text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
            {course.category}
          </span>
        </div>

        <h3 className="text-base font-semibold tracking-tight text-[#0F172A] transition group-hover:text-[#2563EB] dark:text-[#F8FAFC] dark:group-hover:text-blue-400">
          {course.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-[#475569] dark:text-[#94A3B8]">
          {course.description}
        </p>

        {progressPercentage !== null && (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-[#475569] dark:text-[#94A3B8]">Progress</span>
              <span className="font-semibold text-[#2563EB] dark:text-blue-400">
                {progressPercentage}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Bottom Metadata Bar */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3.5 text-xs text-[#475569] dark:border-[#1F2937] dark:text-[#94A3B8]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <BookOpen className="h-3.5 w-3.5 text-[#475569] dark:text-[#94A3B8]" strokeWidth={1.75} />
            {totalLessons} lessons · {course.difficulty}
          </span>
          <span className="font-semibold text-[#2563EB] dark:text-blue-400">{actionLabel}</span>
        </div>
      </div>
    </Link>
  );
}
