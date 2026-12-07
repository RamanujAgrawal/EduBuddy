import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children, clerkEnabled }) {
  const location = useLocation();

  if (!clerkEnabled) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  return <ClerkProtectedGuard location={location}>{children}</ClerkProtectedGuard>;
}

function ClerkProtectedGuard({ children, location }) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-[#57534E] dark:text-[#A1A1A8]">
          <Loader2 className="h-5 w-5 animate-spin text-[#1D4ED8] dark:text-blue-400" strokeWidth={1.5} />
          <p className="text-sm font-medium">Verifying your session</p>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  return children;
}
