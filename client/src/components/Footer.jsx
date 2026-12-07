import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export default function Footer() {
  const linkClass =
    'transition-colors duration-150 ease-out hover:text-[#1C1917] dark:hover:text-[#EDEDEB]';

  return (
    <footer className="border-t border-[#1C1917]/10 bg-white dark:border-white/[0.08] dark:bg-[#18181B]">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-3 md:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D4ED8] text-white">
                <GraduationCap className="h-4 w-4" strokeWidth={1.5} />
              </div>
              <span className="text-base font-semibold text-[#1C1917] dark:text-[#EDEDEB]">
                EduBuddy
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A1A1A8]">
              Structured technical courses, practice quizzes, and guided study support in one
              focused workspace.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-xs font-medium text-[#1C1917] dark:text-[#EDEDEB]">Platform</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#57534E] dark:text-[#A1A1A8]">
              <li>
                <Link to="/courses" className={linkClass}>
                  Course catalog
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className={linkClass}>
                  Student dashboard
                </Link>
              </li>
              <li>
                <Link to="/profile" className={linkClass}>
                  Learning profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Tracks */}
          <div>
            <h3 className="text-xs font-medium text-[#1C1917] dark:text-[#EDEDEB]">Tracks</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#57534E] dark:text-[#A1A1A8]">
              <li>
                <Link to="/courses?category=Computer%20Science" className={linkClass}>
                  Algorithms &amp; DSA
                </Link>
              </li>
              <li>
                <Link to="/courses?category=Web%20Development" className={linkClass}>
                  Web engineering
                </Link>
              </li>
              <li>
                <Link to="/courses?category=Artificial%20Intelligence" className={linkClass}>
                  Machine learning
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-medium text-[#1C1917] dark:text-[#EDEDEB]">Policies</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#57534E] dark:text-[#A1A1A8]">
              <li>
                <Link to="/legal/privacy" className={linkClass}>
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link to="/legal/terms" className={linkClass}>
                  Terms of service
                </Link>
              </li>
              <li>
                <Link to="/legal/academic-integrity" className={linkClass}>
                  Academic integrity
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#1C1917]/10 pt-6 text-xs text-[#78716C] sm:flex-row dark:border-white/[0.08] dark:text-[#7D7D85]">
          <p>&copy; {new Date().getFullYear()} EduBuddy</p>
          <p>Structured self-paced study</p>
        </div>
      </div>
    </footer>
  );
}
