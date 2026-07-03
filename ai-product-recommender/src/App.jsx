import { useEffect, useMemo, useState } from 'react';
import './App.css';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import SearchBar from './components/SearchBar';
import RecommendationPanel from './components/RecommendationPanel';
import { useRecommendations } from './hooks/useRecommendations';
import products from './data/products.json';

const STORAGE_KEY = 'aipr_recent_v1';

export default function App() {
  const [query, setQuery] = useState('I want a gaming phone under $500 with good camera');
  const [dark, setDark] = useState(true);
  const [recent, setRecent] = useState([]);

  const { status, error, result, getRecommendations } = useRecommendations({ ttlMs: 1000 * 60 * 30 });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setRecent(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('light', !dark);
  }, [dark]);

  const submit = async () => {
    const q = query.trim();
    if (!q) return;

    setRecent((prev) => {
      const next = [q, ...prev.filter((x) => x !== q)].slice(0, 8);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });

    await getRecommendations(q);
  };

  const topFilters = useMemo(() => {
    // Placeholder for UI filter panel; local pipeline already handles query intent.
    return [
      'Category',
      'Budget Slider',
      'Brand',
      'RAM',
      'Storage',
      'Rating',
    ];
  }, []);

  return (
    <div className={dark ? 'app-dark' : 'app-light'}>
      <Header dark={dark} onToggleDark={() => setDark((d) => !d)} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="text-sm font-semibold text-white/80">Filters</div>
              <div className="mt-4 space-y-3 text-sm text-white/60">
                {topFilters.map((f) => (
                  <div key={f} className="flex items-center justify-between">
                    <span>{f}</span>
                    <span className="h-2 w-20 rounded-full bg-white/10" />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <Sidebar recent={recent} />
            </div>
          </div>

          <section className="lg:col-span-9">
            <div className="space-y-3">
              <div className="text-xs font-semibold tracking-wide text-fuchsia-200/90">
                🔍 Search
              </div>
              <h1 className="text-3xl font-extrabold text-white">
                AI Product Recommender
              </h1>
              <p className="text-white/60">
                Token-optimized pipeline: normalize → cache → local filter → send ONLY top candidates → single GPT call.
              </p>
            </div>

            <div className="mt-6">
              <SearchBar
                value={query}
                onChange={setQuery}
                onSubmit={submit}
                disabled={status === 'loading'}
              />
            </div>

            {error ? (
              <div className="mt-4 rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">
                {String(error?.message || error)}
              </div>
            ) : null}

            <RecommendationPanel status={status} result={result} products={products} />
          </section>
        </div>
      </main>
    </div>
  );
}

