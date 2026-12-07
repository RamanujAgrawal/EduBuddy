import { SignIn, SignUp, UserProfile } from '@clerk/react';
import { AlertCircle, GraduationCap } from 'lucide-react';
import LearningProfileTab from '../components/LearningProfileTab';
import { clerkBaseAppearance, clerkProfileAppearance } from '../lib/clerkConfig';
import { useDocumentTitle } from '../lib/useDocumentTitle';

function ClerkMissingNotice() {
  return (
    <div className="mx-auto my-16 max-w-lg rounded-xl border border-amber-500/20 bg-amber-50 p-6 text-amber-900 shadow-xs dark:border-amber-400/20 dark:bg-amber-950/30 dark:text-amber-200">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" strokeWidth={1.5} />
        <div>
          <h2 className="text-base font-medium">Clerk publishable key not configured</h2>
          <p className="mt-1.5 text-sm leading-relaxed">
            Set <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs dark:bg-amber-900/50">VITE_CLERK_PUBLISHABLE_KEY</code>{' '}
            in <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs dark:bg-amber-900/50">client/.env</code>{' '}
            to enable authentication.
          </p>
        </div>
      </div>
    </div>
  );
}

export function SignInPage({ clerkEnabled }) {
  useDocumentTitle('Sign in');
  if (!clerkEnabled) return <ClerkMissingNotice />;
  return (
    <div className="flex min-h-[calc(100dvh-5rem)] items-center justify-center px-4 py-8 sm:py-12">
      <SignIn
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
        forceRedirectUrl="/dashboard"
        appearance={clerkBaseAppearance}
      />
    </div>
  );
}

export function SignUpPage({ clerkEnabled }) {
  useDocumentTitle('Create account');
  if (!clerkEnabled) return <ClerkMissingNotice />;
  return (
    <div className="flex min-h-[calc(100dvh-5rem)] items-center justify-center px-4 py-8 sm:py-12">
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        forceRedirectUrl="/dashboard"
        appearance={clerkBaseAppearance}
      />
    </div>
  );
}

export function ProfilePage({ clerkEnabled }) {
  useDocumentTitle('Account');
  if (!clerkEnabled) return <ClerkMissingNotice />;
  return (
    <div className="mx-auto flex max-w-5xl justify-center px-3 py-6 sm:px-4 sm:py-10">
      <UserProfile routing="path" path="/profile" appearance={clerkProfileAppearance}>
        <UserProfile.Page
          label="Learning profile"
          labelIcon={<GraduationCap className="h-4 w-4" strokeWidth={1.5} />}
          url="learning-profile"
        >
          <LearningProfileTab />
        </UserProfile.Page>
      </UserProfile>
    </div>
  );
}
