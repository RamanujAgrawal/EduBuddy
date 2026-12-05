import { NavLink } from 'react-router-dom';
import { Show } from '@clerk/react';
import { BookOpen, LayoutDashboard, LogIn, User } from 'lucide-react';

export default function MobileBottomNav({ clerkEnabled }) {
  const tabClass = ({ isActive }) =>
    `flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-[11px] font-medium transition ${
      isActive
        ? 'text-[#2563EB] dark:text-blue-400'
        : 'text-[#475569] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]'
    }`;

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E2E8F0] bg-white/95 px-2 pt-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden dark:border-[#1F2937] dark:bg-[#111827]/95"
    >
      <div className="mx-auto flex max-w-md items-center justify-around gap-1">
        <NavLink to="/courses" className={tabClass}>
          <BookOpen className="h-5 w-5" strokeWidth={1.75} />
          <span>Courses</span>
        </NavLink>

        <NavLink to="/dashboard" className={tabClass}>
          <LayoutDashboard className="h-5 w-5" strokeWidth={1.75} />
          <span>Dashboard</span>
        </NavLink>

        {clerkEnabled ? (
          <>
            <Show when="signed-in">
              <NavLink to="/profile" className={tabClass}>
                <User className="h-5 w-5" strokeWidth={1.75} />
                <span>Profile</span>
              </NavLink>
            </Show>
            <Show when="signed-out">
              <NavLink to="/sign-in" className={tabClass}>
                <LogIn className="h-5 w-5" strokeWidth={1.75} />
                <span>Sign In</span>
              </NavLink>
            </Show>
          </>
        ) : (
          <NavLink to="/sign-in" className={tabClass}>
            <User className="h-5 w-5" strokeWidth={1.75} />
            <span>Profile</span>
          </NavLink>
        )}
      </div>
    </nav>
  );
}
