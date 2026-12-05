import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — EduBuddy` : 'EduBuddy — Structured Online Learning';
  }, [title]);
}
