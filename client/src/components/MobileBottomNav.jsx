import { NavLink } from 'react-router-dom';
import { Show } from '@clerk/react';
import { BookOpen, LayoutDashboard, LogIn, User } from 'lucide-react';

export default function MobileBottomNav({ clerkEnabled }) {
  const tabClass = ({ isActive }) =>
    `flex min-h-[48px] flex-1 flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors duration-150 ease-out ${
      isActive
        ? 'text-[#1D4ED8] dark:text-blue-400'
        : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#A1A1A8] dark:hover:text-[#EDEDEB]'
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#1C1917]/10 bg-[#FAF9F6]/95 px-2 pt-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden dark:border-white/[0.08] dark:bg-[#121214]/95"
    >
      <div className="mx-auto flex max-w-md items-center justify-around gap-1">
        <NavLink to="/courses" className={tabClass}>
          <BookOpen className="h-4 w-4" strokeWidth={1.5} />
          <span>Courses</span>
        </NavLink>

        <NavLink to="/dashboard" className={tabClass}>
          <LayoutDashboard className="h-4 w-4" strokeWidth={1.5} />
          <span>Dashboard</span>
        </NavLink>

        {clerkEnabled ? (
          <>
            <Show when="signed-in">
              <NavLink to="/profile" className={tabClass}>
                <User className="h-4 w-4" strokeWidth={1.5} />
                <span>Profile</span>
              </NavLink>
            </Show>
            <Show when="signed-out">
              <NavLink to="/sign-in" className={tabClass}>
                <LogIn className="h-4 w-4" strokeWidth={1.5} />
                <span>Sign in</span>
              </NavLink>
            </Show>
          </>
        ) : (
          <NavLink to="/sign-in" className={tabClass}>
            <User className="h-4 w-4" strokeWidth={1.5} />
            <span>Profile</span>
          </NavLink>
        )}
      </div>
    </nav>
  );
}
