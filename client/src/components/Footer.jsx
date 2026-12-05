import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white dark:border-[#1F2937] dark:bg-[#111827]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-3 md:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <GraduationCap className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <span className="text-base font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                EduBuddy
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#475569] dark:text-[#94A3B8]">
              Structured technical courses, interactive practice quizzes, and measurable progress
              for serious learners.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#475569] dark:text-[#94A3B8]">
              <li>
                <Link to="/courses" className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC]">
                  Course Catalog
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC]">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC]">
                  Learning Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
              Resources
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#475569] dark:text-[#94A3B8]">
              <li>
                <Link
                  to="/courses?category=Computer%20Science"
                  className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                >
                  Algorithms &amp; DSA
                </Link>
              </li>
              <li>
                <Link
                  to="/courses?category=Web%20Development"
                  className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                >
                  Web Engineering
                </Link>
              </li>
              <li>
                <Link
                  to="/courses?category=Artificial%20Intelligence"
                  className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
                >
                  Machine Learning
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A] dark:text-[#F8FAFC]">
              Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#475569] dark:text-[#94A3B8]">
              <li>
                <Link to="/courses" className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC]">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC]">
                  Academic Integrity
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#E2E8F0] pt-6 text-xs text-[#475569] sm:flex-row dark:border-[#1F2937] dark:text-[#94A3B8]">
          <p>&copy; {new Date().getFullYear()} EduBuddy. All rights reserved.</p>
          <p>Built for structured, self-paced mastery.</p>
        </div>
      </div>
    </footer>
  );
}
