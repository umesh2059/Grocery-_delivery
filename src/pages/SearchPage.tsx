import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { products, type Product } from "../data/products";
import { createSearchController, type SearchController } from "../api/mockApi";
import { useCartStore } from "../stores/cartStore";

interface RequestLog {
  id: number;
  query: string;
  status: 'pending' | 'completed' | 'aborted';
  startTime: number;
  endTime?: number;
  latency?: number;
  resultCount?: number;
}

function SearchDebugPanel({
  requestLogs
}: {
  requestLogs: RequestLog[];
}) {
  const [showDebug, setShowDebug] = useState(false);

  const completedCount = requestLogs.filter(r => r.status === 'completed').length;
  const abortedCount = requestLogs.filter(r => r.status === 'aborted').length;
  const pendingCount = requestLogs.filter(r => r.status === 'pending').length;

  return (
    <div className="mb-6">
      <button
        onClick={() => setShowDebug(!showDebug)}
        className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
      >
        <svg className={`w-4 h-4 transition-transform ${showDebug ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
        Search Request Debug Panel
        {requestLogs.length > 0 && (
          <span className="ml-1 text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">
            {requestLogs.length} requests
          </span>
        )}
      </button>

      {showDebug && (
        <div className="mt-3 bg-gray-900 rounded-lg border border-gray-700 overflow-hidden">
          {requestLogs.length === 0 ? (
            <div className="p-6 text-center text-gray-500 text-sm">
              <p>No search requests yet.</p>
              <p className="mt-1 text-xs">Type in the search box to see request logs.</p>
            </div>
          ) : (
            <>
              <div className="p-3 border-b border-gray-700 bg-gray-800">
                <div className="flex items-center gap-4 text-xs font-mono">
                  <div className="flex items-center gap-1">
                    <span className="text-green-400">✅</span>
                    <span className="text-gray-400">Completed:</span>
                    <span className="text-green-400 font-bold">{completedCount}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-red-400">❌</span>
                    <span className="text-gray-400">Aborted:</span>
                    <span className="text-red-400 font-bold">{abortedCount}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400">⏳</span>
                    <span className="text-gray-400">Pending:</span>
                    <span className="text-yellow-400 font-bold">{pendingCount}</span>
                  </div>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto">
                <table className="w-full text-xs font-mono">
                  <thead className="bg-gray-800 sticky top-0">
                    <tr className="text-left text-gray-400">
                      <th className="px-3 py-2 w-16">ID</th>
                      <th className="px-3 py-2">Query</th>
                      <th className="px-3 py-2 w-24">Status</th>
                      <th className="px-3 py-2 w-20">Latency</th>
                      <th className="px-3 py-2 w-20">Results</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requestLogs.slice().reverse().map((log) => (
                      <tr
                        key={log.id}
                        className="border-t border-gray-800 hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="px-3 py-2">
                          <span className={`font-bold ${
                            log.status === 'completed' ? 'text-green-400' :
                            log.status === 'aborted' ? 'text-red-400' :
                            'text-yellow-400'
                          }`}>
                            #{log.id}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-gray-300 truncate max-w-xs">
                          {log.query || <span className="text-gray-500 italic">empty</span>}
                        </td>
                        <td className="px-3 py-2">
                          {log.status === 'completed' && (
                            <span className="text-green-400">✅ Done</span>
                          )}
                          {log.status === 'aborted' && (
                            <span className="text-red-400">❌ Aborted</span>
                          )}
                          {log.status === 'pending' && (
                            <span className="text-yellow-400 animate-pulse">⏳ Running</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-gray-400">
                          {log.latency ? `${log.latency}ms` : '—'}
                        </td>
                        <td className="px-3 py-2 text-gray-400">
                          {log.resultCount !== undefined ? (
                            <span className="text-cyan-400">{log.resultCount}</span>
                          ) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3 border-t border-gray-700 bg-gray-800 text-gray-500 text-xs space-y-1">
                <p><strong className="text-gray-400">💡 How to test:</strong></p>
                <p>Type quickly: "m" → "i" → "l" → "k" (fast typing)</p>
                <p>Watch above: older requests get ❌ Aborted, only latest ✅ Done updates UI</p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [results, setResults] = useState<Product[]>(products);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [requestLogs, setRequestLogs] = useState<RequestLog[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const controllerRef = useRef<SearchController>(createSearchController());

  const performSearch = useCallback(async (searchQuery: string, category: string) => {
    const controller = controllerRef.current;
    setIsLoading(true);
    setError(null);

    const requestId = controller.getCurrentRequestId() + 1;
    const startTime = Date.now();
    const queryDisplay = searchQuery || category || 'All products';

    setRequestLogs(prev => [...prev, {
      id: requestId,
      query: queryDisplay,
      status: 'pending',
      startTime
    }]);

    try {
      const response = await controller.search({
        query: searchQuery || undefined,
        category: category || undefined,
      });

      const endTime = Date.now();
      const latency = endTime - startTime;

      setRequestLogs(prev => prev.map(log =>
        log.id === response.requestId
          ? { ...log, status: 'completed', endTime, latency, resultCount: response.products.length }
          : log
      ));

      setResults(response.products);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setRequestLogs(prev => prev.map(log =>
          log.id === requestId && log.status === 'pending'
            ? { ...log, status: 'aborted', endTime: Date.now() }
            : log
        ));
        return;
      }
      setError("Search failed. Please try again.");
      console.error("Search error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const cat = searchParams.get("category");
    const q = searchParams.get("q");

    if (cat) setSelectedCategory(cat);
    if (q) setQuery(q);
    setIsInitialized(true);
  }, [searchParams]);

  useEffect(() => {
    if (!isInitialized) return;

    const newParams = new URLSearchParams();
    if (selectedCategory) newParams.set("category", selectedCategory);
    if (query) newParams.set("q", query);
    setSearchParams(newParams, { replace: true });
  }, [selectedCategory, query, setSearchParams, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;

    if (!query && !selectedCategory) {
      setResults(products);
      setIsLoading(false);
      return;
    }

    const debounceTimer = setTimeout(() => {
      performSearch(query, selectedCategory);
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [query, selectedCategory, performSearch, isInitialized]);

  const handleClearSearch = () => {
    setQuery("");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header with Search */}
      <header className="bg-white border-b border-gray-100 px-4 py-4 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div className="flex-1 flex items-center gap-3 bg-gray-100 rounded-xl px-4 py-3">
            <span className="text-gray-500">🔍</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Egg"
              className="flex-1 bg-transparent border-none outline-none text-gray-900 placeholder-gray-500"
              autoFocus
            />
            {query && (
              <button
                onClick={handleClearSearch}
                className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-white text-sm"
              >
                ×
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-12 h-12 flex items-center justify-center"
          >
            <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between">
            <p className="text-red-700 text-sm">{error}</p>
            <button
              onClick={() => performSearch(query, selectedCategory)}
              className="px-3 py-1 bg-red-600 text-white text-sm font-medium rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        <SearchDebugPanel requestLogs={requestLogs} />

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-200" />
                <div className="p-3 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-5 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-16">
            <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">No products found</h3>
            <p className="mt-2 text-gray-500 text-sm">Try adjusting your search</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const [showAdded, setShowAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product.id);
    setShowAdded(true);
    setTimeout(() => setShowAdded(false), 1000);
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
    >
      <div className="aspect-square bg-gray-50 p-4 flex items-center justify-center">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-contain"
        />
      </div>
      <div className="p-3">
        <h4 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2 min-h-[40px]">
          {product.name}
        </h4>
        <p className="text-xs text-gray-500 mb-2">{product.description.split(',')[0]}</p>
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-gray-900">${product.price.toFixed(2)}</span>
          <button
            onClick={handleAddToCart}
            className="w-10 h-10 bg-green-600 text-white rounded-xl flex items-center justify-center hover:bg-green-700 transition-colors"
          >
            {showAdded ? '✓' : '+'}
          </button>
        </div>
      </div>
    </Link>
  );
}

function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 z-50 md:bottom-6 md:left-1/2 md:right-auto md:-translate-x-1/2 md:max-w-md md:w-full md:rounded-2xl md:shadow-xl md:border md:border-gray-100">
      <div className="flex items-center justify-between w-full max-w-md mx-auto">
        <Link to="/homepage" className="flex flex-col items-center gap-1 text-gray-500">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="text-xs font-medium">Shop</span>
        </Link>

        <Link to="/search" className="flex flex-col items-center gap-1 text-green-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="text-xs font-medium">Explore</span>
        </Link>

        <Link to="/cart" className="flex flex-col items-center gap-1 text-gray-500">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span className="text-xs font-medium">Cart</span>
        </Link>

        <Link to="/favorites" className="flex flex-col items-center gap-1 text-gray-500">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span className="text-xs font-medium">Favourite</span>
        </Link>

        <Link to="/login" className="flex flex-col items-center gap-1 text-gray-500">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="text-xs font-medium">Account</span>
        </Link>
      </div>
    </nav>
  );
}
