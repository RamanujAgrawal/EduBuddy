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
  useDocumentTitle('Course catalog');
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
    <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#1C1917] dark:text-[#EDEDEB]">
          Course Catalog
        </h1>
        <p className="mt-1.5 text-sm text-[#57534E] sm:text-base dark:text-[#A1A1A8]">
          Structured technical courses with practice quizzes, hands-on assignments, and guided study
          support.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="mb-8 space-y-4 rounded-xl border border-[#1C1917]/10 bg-white p-4 shadow-xs dark:border-white/[0.08] dark:bg-[#18181B]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C] dark:text-[#7D7D85]"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses"
              className="min-h-[44px] w-full rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] py-2 pl-10 pr-4 text-base text-[#1C1917] placeholder-[#78716C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 sm:text-sm dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB] dark:placeholder-[#7D7D85]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 shrink-0 text-[#78716C] dark:text-[#7D7D85]" strokeWidth={1.5} />
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              aria-label="Filter by difficulty"
              className="min-h-[44px] w-full rounded-lg border border-[#1C1917]/10 bg-[#FAF9F6] px-3.5 py-2 text-base font-medium text-[#1C1917] focus:border-[#1D4ED8] focus:outline-none sm:w-auto sm:text-sm dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#EDEDEB]"
            >
              {DIFFICULTIES.map((diff) => (
                <option key={diff} value={diff}>
                  Difficulty: {diff}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 ease-out ${
                selectedCategory === cat
                  ? 'bg-[#1D4ED8] text-white dark:bg-[#EDEDEB] dark:text-[#121214]'
                  : 'border border-[#1C1917]/10 bg-[#FAF9F6] text-[#57534E] hover:bg-[#EFECE6] hover:text-[#1C1917] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#A1A1A8] dark:hover:bg-[#2c2c32] dark:hover:text-[#EDEDEB]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-[#DC2626]/20 bg-rose-50 px-4 py-3 text-sm text-[#DC2626] dark:border-[#E5484D]/30 dark:bg-rose-950/40 dark:text-[#E5484D]">
          {error}
        </div>
      )}

      {/* Course Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-80 rounded-xl border border-[#1C1917]/10 bg-white dark:border-white/[0.08] dark:bg-[#18181B]"
            />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#1C1917]/15 bg-white px-6 py-16 text-center dark:border-white/[0.12] dark:bg-[#18181B]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#1C1917]/10 bg-[#FAF9F6] text-[#78716C] dark:border-white/[0.08] dark:bg-[#232327] dark:text-[#7D7D85]">
            <BookOpen className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h3 className="text-base font-medium text-[#1C1917] dark:text-[#EDEDEB]">
            No courses match your filters
          </h3>
          <p className="mt-1 max-w-md text-sm text-[#57534E] dark:text-[#A1A1A8]">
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
              className="min-h-[44px] rounded-lg border border-[#1C1917]/15 bg-[#FAF9F6] px-4 py-2 text-sm font-medium text-[#1C1917] transition-colors duration-150 ease-out hover:bg-[#EFECE6] dark:border-white/[0.1] dark:bg-[#232327] dark:text-[#EDEDEB]"
            >
              Reset filters
            </button>
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-[#1E40AF] disabled:opacity-60"
            >
              {seeding ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
              ) : (
                <Database className="h-4 w-4" strokeWidth={1.5} />
              )}
              Load sample courses
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard key={course._id} course={course} actionLabel="View course" />
          ))}
        </div>
      )}
    </div>
  );
}
