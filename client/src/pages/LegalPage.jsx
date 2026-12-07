import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentTitle } from '../lib/useDocumentTitle';

const LEGAL_DOCS = {
  privacy: {
    title: 'Privacy policy',
    updated: 'Updated December 2026',
    sections: [
      {
        heading: 'Account and profile data',
        body: 'EduBuddy stores your authentication identifier, name, email address, course enrollments, and optional learning preferences so your study progress and quiz scores persist across sessions.',
      },
      {
        heading: 'Lesson interactions and assessments',
        body: 'Questions submitted to the Lesson Tutor, quiz attempts, and assignment evaluations are processed solely to generate feedback and record your course progress.',
      },
      {
        heading: 'Data control',
        body: 'You can update or clear your learning profile fields, social links, and email reminder preferences at any time from your Account settings.',
      },
    ],
  },
  terms: {
    title: 'Terms of service',
    updated: 'Updated December 2026',
    sections: [
      {
        heading: 'Acceptable use',
        body: 'EduBuddy is provided for individual technical study, practice quizzes, and self-paced coursework. Automated scraping or abuse of API rate limits is prohibited.',
      },
      {
        heading: 'Course materials',
        body: 'Curricula, lesson notes, and practice prompts are provided for personal educational reference. Please verify critical production code and architectures independently.',
      },
    ],
  },
  integrity: {
    title: 'Academic integrity',
    updated: 'Updated December 2026',
    sections: [
      {
        heading: 'Learning with guided feedback',
        body: 'Practice quizzes and hands-on lab evaluations are designed to help you verify understanding and identify gaps. Use Lesson Tutor hints to reason through problems step by step.',
      },
      {
        heading: 'Original submissions',
        body: 'When completing module assignments, write and test your own solutions before requesting rubric feedback so your dashboard analytics reflect genuine mastery.',
      },
    ],
  },
};

export default function LegalPage({ docKey = 'privacy' }) {
  const doc = LEGAL_DOCS[docKey] || LEGAL_DOCS.privacy;
  useDocumentTitle(doc.title);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link
        to="/courses"
        className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-sm text-[#57534E] transition-colors duration-150 ease-out hover:text-[#1C1917] dark:text-[#A1A1A8] dark:hover:text-[#EDEDEB]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        Back to courses
      </Link>

      <article className="rounded-xl border border-[#1C1917]/10 bg-white p-6 shadow-xs sm:p-8 dark:border-white/[0.08] dark:bg-[#18181B]">
        <p className="font-mono text-xs text-[#78716C] dark:text-[#7D7D85]">{doc.updated}</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#1C1917] dark:text-[#EDEDEB]">
          {doc.title}
        </h1>

        <div className="mt-8 space-y-6">
          {doc.sections.map((section) => (
            <section
              key={section.heading}
              className="border-t border-[#1C1917]/10 pt-5 dark:border-white/[0.08]"
            >
              <h2 className="text-base font-medium text-[#1C1917] dark:text-[#EDEDEB]">
                {section.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#57534E] dark:text-[#A1A1A8]">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
