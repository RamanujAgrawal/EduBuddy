import { Link, NavLink } from 'react-router-dom';
import { ClerkLoaded, ClerkLoading, Show, UserButton } from '@clerk/react';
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
        label="Learning profile"
        labelIcon={<GraduationCap className="h-4 w-4" strokeWidth={1.5} />}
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
    `inline-flex min-h-[36px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/40 ${
      isActive
        ? 'bg-[#EFECE6] text-[#1C1917] dark:bg-[#232327] dark:text-[#EDEDEB]'
        : 'text-[#57534E] hover:bg-[#EFECE6]/60 hover:text-[#1C1917] dark:text-[#A1A1A8] dark:hover:bg-[#232327]/70 dark:hover:text-[#EDEDEB]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#1C1917]/10 bg-[#FAF9F6]/95 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#121214]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 lg:px-8">
        <Link
          to="/"
          className="flex min-h-[44px] items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/40"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D4ED8] text-white">
            <GraduationCap className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <span className="text-base font-semibold text-[#1C1917] dark:text-[#EDEDEB]">
            EduBuddy
          </span>
        </Link>

        {/* Desktop & Tablet Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/courses" className={navLinkClass}>
            <BookOpen className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            Courses
          </NavLink>
          {clerkEnabled && (
            <Show when="signed-in">
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                Dashboard
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                <User className="h-4 w-4 shrink-0" strokeWidth={1.5} />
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
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#1C1917]/10 bg-white text-[#57534E] transition-colors duration-150 ease-out hover:bg-[#EFECE6] hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/40 dark:border-white/[0.08] dark:bg-[#18181B] dark:text-[#A1A1A8] dark:hover:bg-[#232327] dark:hover:text-[#EDEDEB]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>

          {clerkEnabled ? (
            <>
              {/* Static placeholder while Clerk initializes prevents header pop-in shift */}
              <ClerkLoading>
                <div className="flex items-center gap-2">
                  <Link
                    to="/sign-in"
                    className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-[#57534E] dark:text-[#A1A1A8]"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/sign-up"
                    className="hidden min-h-[40px] items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white sm:inline-flex dark:bg-[#EDEDEB] dark:text-[#121214]"
                  >
                    Get started
                  </Link>
                </div>
              </ClerkLoading>
              <ClerkLoaded>
                <Show when="signed-out">
                  <Link
                    to="/sign-in"
                    className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-[#57534E] transition-colors duration-150 ease-out hover:text-[#1C1917] dark:text-[#A1A1A8] dark:hover:text-[#EDEDEB]"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/sign-up"
                    className="hidden min-h-[40px] items-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-[#1E40AF] sm:inline-flex dark:bg-[#EDEDEB] dark:text-[#121214] dark:hover:bg-white"
                  >
                    Get started
                  </Link>
                </Show>
                <Show when="signed-in">
                  <div className="flex min-h-[44px] min-w-[44px] items-center justify-center">
                    <EduBuddyUserButton />
                  </div>
                </Show>
              </ClerkLoaded>
            </>
          ) : (
            <Link
              to="/sign-in"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[#1C1917]/10 bg-white px-3 py-1.5 text-xs font-medium text-[#57534E] dark:border-white/[0.08] dark:bg-[#18181B] dark:text-[#A1A1A8]"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
