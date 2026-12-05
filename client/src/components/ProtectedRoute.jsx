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
        <div className="flex flex-col items-center gap-3 text-[#475569] dark:text-[#94A3B8]">
          <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" strokeWidth={1.75} />
          <p className="text-sm font-medium">Verifying your session...</p>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  return children;
}
