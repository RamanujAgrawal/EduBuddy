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
  { id: 'Concise', desc: 'Crisp bullet points and short snippets.' },
  { id: 'Detailed', desc: 'Step-by-step explanations with examples.' },
  { id: 'Socratic', desc: 'Guiding questions before full solutions.' },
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
      setSavedMsg('Profile updated');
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
        <Loader2 className="h-5 w-5 animate-spin text-[#1D4ED8] dark:text-blue-400" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-6 text-[#1C1917] dark:text-[#EDEDEB]">
      <div className="border-b border-[#1C1917]/10 pb-4 dark:border-white/[0.08]">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-[#57534E] dark:text-[#A1A1A8]" strokeWidth={1.5} />
          <h2 className="text-lg font-medium">Learning profile</h2>
        </div>
        <p className="mt-1 text-xs text-[#57534E] dark:text-[#A1A1A8]">
          Academic background, study assistant style, and learning goals
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-[#DC2626]/20 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-[#DC2626] dark:border-[#E5484D]/30 dark:bg-rose-950/40 dark:text-[#E5484D]">
          {error}
        </div>
      )}

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-[#16A34A]/20 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-[#16A34A] dark:border-[#4CC38A]/30 dark:bg-emerald-950/40 dark:text-[#4CC38A]">
          <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Academic Background */}
      <section className="space-y-4">
        <h3 className="text-xs font-medium text-[#57534E] dark:text-[#A1A1A8]">
          Background and experience
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Institution or school</label>
            <input
              type="text"
              value={form.institution}
              onChange={(e) => setForm((p) => ({ ...p, institution: e.target.value }))}
              placeholder="University or independent"
              className="min-h-[40px] w-full rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-3 py-2 text-base focus:border-[#1D4ED8] focus:bg-white focus:outline-none sm:text-sm dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Experience level</label>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] p-1 dark:border-white/[0.08] dark:bg-[#232327]">
              {EXPERIENCE_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, experienceLevel: lvl }))}
                  className={`min-h-[36px] rounded-md py-1.5 text-xs font-medium transition-colors duration-150 ease-out ${
                    form.experienceLevel === lvl
                      ? 'bg-[#1D4ED8] text-white dark:bg-[#EDEDEB] dark:text-[#121214]'
                      : 'text-[#57534E] hover:bg-[#EFECE6] dark:text-[#A1A1A8] dark:hover:bg-[#2c2c32]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Bio</label>
          <textarea
            rows={2}
            maxLength={500}
            value={form.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
            placeholder="Current topics or study focus"
            className="w-full rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-3 py-2 text-base focus:border-[#1D4ED8] focus:bg-white focus:outline-none sm:text-sm dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB]"
          />
        </div>
      </section>

      {/* Social Links */}
      <section className="space-y-3 border-t border-[#1C1917]/10 pt-4 dark:border-white/[0.08]">
        <h3 className="text-xs font-medium text-[#57534E] dark:text-[#A1A1A8]">Social links</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <Github
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C] dark:text-[#7D7D85]"
              strokeWidth={1.5}
            />
            <input
              type="url"
              value={form.github}
              onChange={(e) => setForm((p) => ({ ...p, github: e.target.value }))}
              placeholder="https://github.com/username"
              className="min-h-[40px] w-full rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] py-2 pl-9 pr-3 text-base focus:border-[#1D4ED8] focus:bg-white focus:outline-none sm:text-sm dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB]"
            />
          </div>
          <div className="relative">
            <Linkedin
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C] dark:text-[#7D7D85]"
              strokeWidth={1.5}
            />
            <input
              type="url"
              value={form.linkedin}
              onChange={(e) => setForm((p) => ({ ...p, linkedin: e.target.value }))}
              placeholder="https://linkedin.com/in/username"
              className="min-h-[40px] w-full rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] py-2 pl-9 pr-3 text-base focus:border-[#1D4ED8] focus:bg-white focus:outline-none sm:text-sm dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB]"
            />
          </div>
        </div>
      </section>

      {/* Study Assistant & Quiz Preferences */}
      <section className="space-y-4 border-t border-[#1C1917]/10 pt-4 dark:border-white/[0.08]">
        <div className="flex items-center gap-2">
          <MessageSquareText className="h-4 w-4 text-[#78716C] dark:text-[#7D7D85]" strokeWidth={1.5} />
          <h3 className="text-xs font-medium text-[#57534E] dark:text-[#A1A1A8]">
            Study assistant and quiz preferences
          </h3>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium">Preferred teaching style</label>
          <div className="grid gap-2 sm:grid-cols-3">
            {TEACHING_STYLES.map((style) => {
              const active = form.teachingStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, teachingStyle: style.id }))}
                  className={`min-h-[44px] rounded-lg border p-3 text-left transition-colors duration-150 ease-out ${
                    active
                      ? 'border-[#1D4ED8] bg-blue-50/60 ring-1 ring-[#1D4ED8] dark:border-blue-400 dark:bg-blue-950/30'
                      : 'border-[#1C1917]/10 bg-[#FAF9F6] hover:border-[#1C1917]/25 dark:border-white/[0.08] dark:bg-[#232327]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">{style.id}</span>
                    {active && <Check className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-blue-400" strokeWidth={1.5} />}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-[#57534E] dark:text-[#A1A1A8]">
                    {style.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium">Default quiz difficulty</label>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] p-1 dark:border-white/[0.08] dark:bg-[#232327]">
              {QUIZ_DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, quizDifficulty: diff }))}
                  className={`min-h-[36px] rounded-md py-1.5 text-xs font-medium transition-colors duration-150 ease-out ${
                    form.quizDifficulty === diff
                      ? 'bg-[#1D4ED8] text-white dark:bg-[#EDEDEB] dark:text-[#121214]'
                      : 'text-[#57534E] hover:bg-[#EFECE6] dark:text-[#A1A1A8] dark:hover:bg-[#2c2c32]'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium">
              <Target className="h-3.5 w-3.5 text-[#78716C] dark:text-[#7D7D85]" strokeWidth={1.5} />
              Daily study goal (minutes/day)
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
              className="min-h-[40px] w-full rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-3 py-2 font-mono text-base tabular-nums focus:border-[#1D4ED8] focus:bg-white focus:outline-none sm:text-sm dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB]"
            />
          </div>
        </div>
      </section>

      {/* Learning Goals / Interest Tags */}
      <section className="space-y-3 border-t border-[#1C1917]/10 pt-4 dark:border-white/[0.08]">
        <h3 className="text-xs font-medium text-[#57534E] dark:text-[#A1A1A8]">
          Learning goals and interest tags
        </h3>

        <div className="flex flex-wrap gap-2">
          {SUGGESTED_TAGS.map((tag) => {
            const selected = form.interestTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 ease-out ${
                  selected
                    ? 'bg-[#1D4ED8] text-white dark:bg-[#EDEDEB] dark:text-[#121214]'
                    : 'border border-[#1C1917]/10 bg-[#FAF9F6] text-[#57534E] hover:bg-[#EFECE6] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#A1A1A8]'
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
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#1D4ED8] px-3 py-1 text-xs font-medium text-white dark:bg-[#EDEDEB] dark:text-[#121214]"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-label={`Remove ${tag}`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md hover:opacity-75"
                >
                  <X className="h-3 w-3" strokeWidth={1.5} />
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
            placeholder="Add interest tag"
            className="min-h-[40px] flex-1 rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-3 py-1.5 text-base focus:border-[#1D4ED8] focus:bg-white focus:outline-none sm:text-sm dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB]"
          />
          <button
            type="button"
            onClick={addCustomTag}
            className="inline-flex min-h-[40px] min-w-[44px] items-center justify-center gap-1 rounded-lg border border-[#1C1917]/15 bg-[#FAF9F6] px-3.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#EFECE6] dark:border-white/[0.1] dark:bg-[#232327] dark:text-[#EDEDEB]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} /> Add
          </button>
        </div>
      </section>

      {/* Email Reminder Toggles */}
      <section className="space-y-3 border-t border-[#1C1917]/10 pt-4 dark:border-white/[0.08]">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#78716C] dark:text-[#7D7D85]" strokeWidth={1.5} />
          <h3 className="text-xs font-medium text-[#57534E] dark:text-[#A1A1A8]">Email reminders</h3>
        </div>

        <div className="space-y-2">
          <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-3.5 py-2.5 dark:border-white/[0.08] dark:bg-[#232327]">
            <div>
              <p className="text-xs font-medium">Quiz practice reminders</p>
              <p className="text-xs text-[#57534E] dark:text-[#A1A1A8]">
                Reminders to revisit concepts via spaced practice quizzes
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.quizReminders}
              onChange={(e) => setForm((p) => ({ ...p, quizReminders: e.target.checked }))}
              className="h-5 w-5 shrink-0 rounded border-[#1C1917]/20 text-[#1D4ED8] focus:ring-[#1D4ED8]"
            />
          </label>

          <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-3.5 py-2.5 dark:border-white/[0.08] dark:bg-[#232327]">
            <div>
              <p className="text-xs font-medium">Weekly progress summary</p>
              <p className="text-xs text-[#57534E] dark:text-[#A1A1A8]">
                Weekly digest of completed lessons and quiz performance
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.weeklySummary}
              onChange={(e) => setForm((p) => ({ ...p, weeklySummary: e.target.checked }))}
              className="h-5 w-5 shrink-0 rounded border-[#1C1917]/20 text-[#1D4ED8] focus:ring-[#1D4ED8]"
            />
          </label>
        </div>
      </section>

      <div className="flex justify-end border-t border-[#1C1917]/10 pt-4 dark:border-white/[0.08]">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 ease-out hover:bg-[#1E40AF] disabled:opacity-60 sm:w-auto dark:bg-[#EDEDEB] dark:text-[#121214]"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
          ) : (
            <Save className="h-4 w-4" strokeWidth={1.5} />
          )}
          Save learning profile
        </button>
      </div>
    </form>
  );
}
