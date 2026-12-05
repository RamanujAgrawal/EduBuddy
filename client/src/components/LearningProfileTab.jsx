import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import {
  Bell,
  Check,
  CheckCircle2,
  Github,
  GraduationCap,
  Linkedin,
  Loader2,
  MessageSquareText,
  Plus,
  Save,
  Target,
  X,
} from 'lucide-react';
import { api, getAuthHeaders } from '../lib/api';
import { useToast } from '../context/ToastContext';

const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const TEACHING_STYLES = [
  { id: 'Concise', desc: 'Crisp, high-signal bullet points and short snippets.' },
  { id: 'Detailed', desc: 'Step-by-step explanations with analogies and examples.' },
  { id: 'Socratic', desc: 'Guiding questions and hints to build intuition.' },
];
const QUIZ_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const SUGGESTED_TAGS = [
  'Algorithms',
  'React',
  'Node.js',
  'Machine Learning',
  'System Design',
  'Python',
  'Databases',
  'Cloud Architecture',
];

export default function LearningProfileTab() {
  const { getToken } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');
  const [customTag, setCustomTag] = useState('');

  const [form, setForm] = useState({
    bio: '',
    institution: '',
    experienceLevel: 'Beginner',
    github: '',
    linkedin: '',
    teachingStyle: 'Detailed',
    quizDifficulty: 'Medium',
    interestTags: [],
    dailyStudyGoalMinutes: 30,
    quizReminders: true,
    weeklySummary: true,
  });

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      setError('');
      try {
        const headers = await getAuthHeaders(getToken);
        const { data } = await api.get('/users/profile', { headers });
        if (!active) return;

        setForm({
          bio: data.profile?.bio || '',
          institution: data.profile?.institution || '',
          experienceLevel: data.profile?.experienceLevel || 'Beginner',
          github: data.profile?.socialLinks?.github || '',
          linkedin: data.profile?.socialLinks?.linkedin || '',
          teachingStyle: data.preferences?.teachingStyle || 'Detailed',
          quizDifficulty: data.preferences?.quizDifficulty || 'Medium',
          interestTags: data.preferences?.interestTags || [],
          dailyStudyGoalMinutes: data.preferences?.dailyStudyGoalMinutes ?? 30,
          quizReminders: data.preferences?.emailReminders?.quizReminders ?? true,
          weeklySummary: data.preferences?.emailReminders?.weeklySummary ?? true,
        });
      } catch (err) {
        if (active) setError(err.response?.data?.error || 'Could not load learning profile.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [getToken]);

  const toggleTag = (tag) => {
    setForm((prev) => {
      const exists = prev.interestTags.includes(tag);
      return {
        ...prev,
        interestTags: exists
          ? prev.interestTags.filter((t) => t !== tag)
          : [...prev.interestTags, tag],
      };
    });
  };

  const addCustomTag = () => {
    const clean = customTag.trim();
    if (!clean) return;
    if (!form.interestTags.includes(clean)) {
      setForm((prev) => ({ ...prev, interestTags: [...prev.interestTags, clean] }));
    }
    setCustomTag('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedMsg('');

    try {
      const headers = await getAuthHeaders(getToken);
      await api.put(
        '/users/profile',
        {
          profile: {
            bio: form.bio,
            institution: form.institution,
            experienceLevel: form.experienceLevel,
            socialLinks: {
              github: form.github,
              linkedin: form.linkedin,
            },
          },
          preferences: {
            teachingStyle: form.teachingStyle,
            quizDifficulty: form.quizDifficulty,
            interestTags: form.interestTags,
            dailyStudyGoalMinutes: Number(form.dailyStudyGoalMinutes) || 30,
            emailReminders: {
              quizReminders: form.quizReminders,
              weeklySummary: form.weeklySummary,
            },
          },
        },
        { headers }
      );
      setSavedMsg('Profile updated. Study Assistant and quiz defaults are saved.');
      showToast('Profile updated');
      setTimeout(() => setSavedMsg(''), 4000);
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to save learning profile.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-6 text-[#0F172A] dark:text-[#F8FAFC]">
      <div className="border-b border-[#E2E8F0] pb-4 dark:border-[#1F2937]">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-[#2563EB] dark:text-blue-400" strokeWidth={1.75} />
          <h2 className="text-lg font-bold tracking-tight">Learning Profile</h2>
        </div>
        <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
          Personalize your academic background, Study Assistant teaching style, and study goals.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" strokeWidth={1.75} />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Academic Background */}
      <section className="space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
          Background &amp; Experience
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Institution / School</label>
            <input
              type="text"
              value={form.institution}
              onChange={(e) => setForm((p) => ({ ...p, institution: e.target.value }))}
              placeholder="e.g., Stanford University or Self-Taught"
              className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-base focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-sm dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Experience Level</label>
            <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-[#1F2937] dark:bg-[#0B0F19]">
              {EXPERIENCE_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, experienceLevel: lvl }))}
                  className={`min-h-[38px] rounded-md py-1.5 text-xs font-semibold transition ${
                    form.experienceLevel === lvl
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569] hover:bg-slate-200/70 dark:text-[#94A3B8] dark:hover:bg-slate-800'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Bio</label>
          <textarea
            rows={2}
            maxLength={500}
            value={form.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
            placeholder="Share what you are currently studying or aiming to build..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-base focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-sm dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
          />
        </div>
      </section>

      {/* Social Links */}
      <section className="space-y-3 border-t border-[#E2E8F0] pt-4 dark:border-[#1F2937]">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
          Social Links
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <Github
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569] dark:text-[#94A3B8]"
              strokeWidth={1.75}
            />
            <input
              type="url"
              value={form.github}
              onChange={(e) => setForm((p) => ({ ...p, github: e.target.value }))}
              placeholder="https://github.com/username"
              className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-base focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-sm dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
            />
          </div>
          <div className="relative">
            <Linkedin
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569] dark:text-[#94A3B8]"
              strokeWidth={1.75}
            />
            <input
              type="url"
              value={form.linkedin}
              onChange={(e) => setForm((p) => ({ ...p, linkedin: e.target.value }))}
              placeholder="https://linkedin.com/in/username"
              className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-base focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-sm dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
            />
          </div>
        </div>
      </section>

      {/* Study Assistant & Quiz Preferences */}
      <section className="space-y-4 border-t border-[#E2E8F0] pt-4 dark:border-[#1F2937]">
        <div className="flex items-center gap-1.5">
          <MessageSquareText className="h-4 w-4 text-[#2563EB] dark:text-blue-400" strokeWidth={1.75} />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
            Study Assistant &amp; Quiz Preferences
          </h3>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold">Preferred Teaching Style</label>
          <div className="grid gap-2 sm:grid-cols-3">
            {TEACHING_STYLES.map((style) => {
              const active = form.teachingStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, teachingStyle: style.id }))}
                  className={`min-h-[44px] rounded-lg border p-3 text-left transition ${
                    active
                      ? 'border-[#2563EB] bg-blue-50/70 ring-1 ring-[#2563EB] dark:border-blue-500 dark:bg-blue-950/40'
                      : 'border-[#E2E8F0] bg-white hover:border-slate-300 dark:border-[#1F2937] dark:bg-[#0B0F19]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">{style.id}</span>
                    {active && <Check className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" strokeWidth={1.75} />}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#475569] dark:text-[#94A3B8]">
                    {style.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Default Quiz Difficulty</label>
            <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-[#1F2937] dark:bg-[#0B0F19]">
              {QUIZ_DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, quizDifficulty: diff }))}
                  className={`min-h-[38px] rounded-md py-1.5 text-xs font-semibold transition ${
                    form.quizDifficulty === diff
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569] hover:bg-slate-200/70 dark:text-[#94A3B8] dark:hover:bg-slate-800'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold">
              <Target className="h-3.5 w-3.5 text-[#2563EB] dark:text-blue-400" strokeWidth={1.75} />
              Daily Study Goal (minutes/day)
            </label>
            <input
              type="number"
              min={5}
              max={600}
              step={5}
              value={form.dailyStudyGoalMinutes}
              onChange={(e) =>
                setForm((p) => ({ ...p, dailyStudyGoalMinutes: e.target.value }))
              }
              className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-base focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-sm dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
            />
          </div>
        </div>
      </section>

      {/* Learning Goals / Interest Tags */}
      <section className="space-y-3 border-t border-[#E2E8F0] pt-4 dark:border-[#1F2937]">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
          Learning Goals &amp; Interest Tags
        </h3>

        <div className="flex flex-wrap gap-2">
          {SUGGESTED_TAGS.map((tag) => {
            const selected = form.interestTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  selected
                    ? 'bg-[#2563EB] text-white'
                    : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-slate-100 dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]'
                }`}
              >
                {tag}
              </button>
            );
          })}
          {form.interestTags
            .filter((t) => !SUGGESTED_TAGS.includes(t))
            .map((tag) => (
              <span
                key={tag}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1 text-xs font-medium text-white"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-label={`Remove ${tag}`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md hover:bg-blue-700"
                >
                  <X className="h-3 w-3" strokeWidth={1.75} />
                </button>
              </span>
            ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomTag();
              }
            }}
            placeholder="Add custom interest tag..."
            className="min-h-[44px] flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-base focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-sm dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
          />
          <button
            type="button"
            onClick={addCustomTag}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} /> Add
          </button>
        </div>
      </section>

      {/* Email Reminder Toggles */}
      <section className="space-y-3 border-t border-[#E2E8F0] pt-4 dark:border-[#1F2937]">
        <div className="flex items-center gap-1.5">
          <Bell className="h-4 w-4 text-[#2563EB] dark:text-blue-400" strokeWidth={1.75} />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
            Email Reminders
          </h3>
        </div>

        <div className="space-y-2.5">
          <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 dark:border-[#1F2937] dark:bg-[#0B0F19]">
            <div>
              <p className="text-xs font-semibold">Quiz Practice Reminders</p>
              <p className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                Get reminders to revisit concepts via spaced practice quizzes.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.quizReminders}
              onChange={(e) => setForm((p) => ({ ...p, quizReminders: e.target.checked }))}
              className="h-5 w-5 shrink-0 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
            />
          </label>

          <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 dark:border-[#1F2937] dark:bg-[#0B0F19]">
            <div>
              <p className="text-xs font-semibold">Weekly Progress Summary</p>
              <p className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                Receive a weekly digest of lessons completed and quiz performance.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.weeklySummary}
              onChange={(e) => setForm((p) => ({ ...p, weeklySummary: e.target.checked }))}
              className="h-5 w-5 shrink-0 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
            />
          </label>
        </div>
      </section>

      <div className="flex justify-end border-t border-[#E2E8F0] pt-4 dark:border-[#1F2937]">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8] disabled:opacity-60 sm:w-auto"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
          ) : (
            <Save className="h-4 w-4" strokeWidth={1.75} />
          )}
          Save Learning Profile
        </button>
      </div>
    </form>
  );
}
