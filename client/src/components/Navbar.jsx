import { Link, NavLink } from 'react-router-dom';
import { Show, UserButton } from '@clerk/react';
import { BookOpen, GraduationCap, LayoutDashboard, Moon, Sun, User } from 'lucide-react';
import LearningProfileTab from './LearningProfileTab';
import { clerkBaseAppearance, clerkProfileAppearance } from '../lib/clerkConfig';
import { useTheme } from '../context/ThemeContext';

function EduBuddyUserButton() {
  return (
    <UserButton
      afterSignOutUrl="/"
      appearance={clerkBaseAppearance}
      userProfileProps={{ appearance: clerkProfileAppearance }}
    >
      <UserButton.UserProfilePage
        label="Learning Profile"
        labelIcon={<GraduationCap className="h-4 w-4" strokeWidth={1.75} />}
        url="learning-profile"
      >
        <LearningProfileTab />
      </UserButton.UserProfilePage>
    </UserButton>
  );
}

export default function Navbar({ clerkEnabled }) {
  const { theme, toggleTheme } = useTheme();

  const navLinkClass = ({ isActive }) =>
    `inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400'
        : 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-[#F8FAFC]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md dark:border-[#1F2937] dark:bg-[#111827]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-h-[44px] items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white">
            <GraduationCap className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <span className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            EduBuddy
          </span>
        </Link>

        {/* Desktop & Tablet Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/courses" className={navLinkClass}>
            <BookOpen className="h-4 w-4" strokeWidth={1.75} />
            Courses
          </NavLink>
          {clerkEnabled && (
            <Show when="signed-in">
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />
                Dashboard
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                <User className="h-4 w-4" strokeWidth={1.75} />
                Profile
              </NavLink>
            </Show>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] transition hover:bg-slate-50 hover:text-[#0F172A] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-[#F8FAFC]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          {clerkEnabled ? (
            <>
              <Show when="signed-out">
                <Link
                  to="/sign-in"
                  className="inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-sm font-medium text-[#475569] transition hover:bg-slate-100 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-[#F8FAFC]"
                >
                  Sign In
                </Link>
                <Link
                  to="/sign-up"
                  className="hidden min-h-[44px] items-center rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] sm:inline-flex"
                >
                  Get Started
                </Link>
              </Show>
              <Show when="signed-in">
                <div className="flex min-h-[44px] min-w-[44px] items-center justify-center">
                  <EduBuddyUserButton />
                </div>
              </Show>
            </>
          ) : (
            <Link
              to="/sign-in"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
            >
              Configure Clerk
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
