import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, Database, Filter, Loader2, Search } from 'lucide-react';
import { api } from '../lib/api';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import { CatalogSkeleton } from '../components/Skeletons';
import CourseCard from '../components/CourseCard';

const DIFFICULTIES = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function CatalogPage() {
  useDocumentTitle('Course Catalog');
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get('category') || 'All'
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) setSelectedCategory(paramCat);
  }, [searchParams]);

  const fetchCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/courses', {
        params: {
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(selectedCategory !== 'All' ? { category: selectedCategory } : {}),
          ...(selectedDifficulty !== 'All' ? { difficulty: selectedDifficulty } : {}),
        },
      });
      setCourses(data.courses || []);
      if (data.categories?.length) {
        setCategories(data.categories);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load course catalog.');
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchCourses, 220);
    return () => clearTimeout(timer);
  }, [search, selectedCategory, selectedDifficulty]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await api.post('/courses/seed', { force: true });
      await fetchCourses();
      showToast('Sample courses loaded');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to seed courses.');
      showToast('Failed to load sample courses', 'error');
    } finally {
      setSeeding(false);
    }
  };

  if (initialLoad && loading) {
    return <CatalogSkeleton />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]">
          Course Catalog
        </h1>
        <p className="mt-1.5 text-sm text-[#475569] sm:text-base dark:text-[#94A3B8]">
          Structured technical courses with practice quizzes, hands-on assignments, and guided study
          support.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="mb-8 space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569] dark:text-[#94A3B8]"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses, topics, or instructors..."
              className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-base text-[#0F172A] placeholder-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15 sm:text-sm dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC] dark:placeholder-slate-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 shrink-0 text-[#475569] dark:text-[#94A3B8]" strokeWidth={1.75} />
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              aria-label="Filter by difficulty"
              className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-base font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none sm:w-auto sm:text-sm dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
            >
              {DIFFICULTIES.map((diff) => (
                <option key={diff} value={diff}>
                  Difficulty: {diff}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                selectedCategory === cat
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-[#F8FAFC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Course Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1F2937] dark:bg-[#111827]"
            />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-white px-6 py-16 text-center dark:border-[#1F2937] dark:bg-[#111827]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
            <BookOpen className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h3 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            No courses match your filters
          </h3>
          <p className="mt-1 max-w-md text-sm text-[#475569] dark:text-[#94A3B8]">
            Clear your active filters to view all available courses, or load the sample catalog.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setSelectedDifficulty('All');
              }}
              className="min-h-[44px] rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-[#1F2937] dark:bg-[#0B0F19] dark:text-[#F8FAFC]"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {seeding ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : (
                <Database className="h-4 w-4" strokeWidth={1.75} />
              )}
              Load Sample Courses
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard key={course._id} course={course} actionLabel="View Course" />
          ))}
        </div>
      )}
    </div>
  );
}
