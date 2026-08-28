import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { products, categories, type Product } from "../data/products";
import { createSearchController, type SearchController } from "../api/mockApi";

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

  const controllerRef = useRef<SearchController>(createSearchController());

  const performSearch = useCallback(async (searchQuery: string, category: string) => {
    const controller = controllerRef.current;
    setIsLoading(true);
    setError(null);

    const requestId = controller.getCurrentRequestId() + 1;
    const startTime = Date.now();
    const queryDisplay = searchQuery || category || 'All products';

    // Add pending request to logs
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

      // Mark request as completed
      setRequestLogs(prev => prev.map(log =>
        log.id === response.requestId
          ? { ...log, status: 'completed', endTime, latency, resultCount: response.products.length }
          : log
      ));

      setResults(response.products);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        // Mark request as aborted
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

  // Initialize from URL params on mount
  useEffect(() => {
    const cat = searchParams.get("category");
    const q = searchParams.get("q");

    if (cat) setSelectedCategory(cat);
    if (q) setQuery(q);
    setIsInitialized(true);
  }, [searchParams]);

  // Sync state to URL params
  useEffect(() => {
    if (!isInitialized) return;

    const newParams = new URLSearchParams();
    if (selectedCategory) newParams.set("category", selectedCategory);
    if (query) newParams.set("q", query);
    setSearchParams(newParams, { replace: true });
  }, [selectedCategory, query, setSearchParams, isInitialized]);

  // Perform search when query or category changes
  useEffect(() => {
    if (!isInitialized) return;

    // If no query or category, show all products immediately without API call
    if (!query && !selectedCategory) {
      setResults(products);
      setIsLoading(false);
      return;
    }

    // Debounce search when there is a query or category filter
    const debounceTimer = setTimeout(() => {
      performSearch(query, selectedCategory);
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [query, selectedCategory, performSearch, isInitialized]);

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category === "All" ? "" : category);
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const handleRetry = () => {
    performSearch(query, selectedCategory);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/homepage" className="text-2xl font-bold text-green-600">FreshCart</Link>
            <div className="flex items-center gap-4">
              <Link to="/cart" className="text-gray-600 hover:text-green-600">Cart</Link>
              <Link to="/login" className="text-gray-600 hover:text-green-600">Login</Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h3 className="font-semibold text-gray-900 mb-4">Categories</h3>
              <ul className="space-y-2">
                {categories.map((cat) => (
                  <li key={cat}>
                    <button
                      onClick={() => handleCategoryChange(cat)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                        selectedCategory === cat || (selectedCategory === "" && cat === "All")
                          ? "bg-green-100 text-green-700 font-medium"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="flex-1">
            <div className="mb-8 relative">
              <input
                type="search"
                value={query}
                onChange={handleQueryChange}
                placeholder="Search products..."
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent pr-12"
                autoFocus
              />
              {isLoading && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-green-600">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span className="text-sm font-medium">Searching...</span>
                </div>
              )}
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between">
                <p className="text-red-700">{error}</p>
                <button
                  onClick={handleRetry}
                  className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            )}

            <SearchDebugPanel requestLogs={requestLogs} />

            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
                    <div className="aspect-square bg-gray-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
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
                <p className="mt-2 text-gray-500">Try adjusting your search or filters.</p>
              </div>
            ) : (
              <>
                <p className="text-gray-500 mb-6">
                  Showing {results.length} product{results.length !== 1 ? "s" : ""}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  {results.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link
      to={`/product/${product.id}`}
      className="group bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
    >
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {(discount > 0 || product.isNew) && (
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {discount > 0 && (
              <span className="bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded">
                -{discount}%
              </span>
            )}
            {product.isNew && (
              <span className="bg-green-500 text-white text-xs font-semibold px-2 py-1 rounded">
                New
              </span>
            )}
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{product.category}</p>
        <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-green-600 transition-colors line-clamp-1">
          {product.name}
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">${product.price.toFixed(2)}</span>
          {product.originalPrice && (
            <span className="text-sm text-gray-400 line-through">${product.originalPrice.toFixed(2)}</span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-yellow-500 text-sm">★ {product.rating}</span>
          <span className="text-gray-400 text-sm">({product.reviewCount})</span>
        </div>
      </div>
    </Link>
  );
}