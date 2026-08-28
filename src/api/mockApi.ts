import { searchProducts, getProductsByCategory, type Product } from "../data/products";

export interface SearchParams {
  query?: string;
  category?: string;
}

export interface SearchResponse {
  products: Product[];
  requestId: number;
  timestamp: number;
}

let requestCounter = 0;

function generateRequestId(): number {
  return ++requestCounter;
}

function randomLatency(min = 2000, max = 5000): number {
// function randomLatency(min = 200, max = 1200): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export async function searchProductsApi(
  params: SearchParams,
  options?: { signal?: AbortSignal; requestId?: number }
): Promise<SearchResponse> {
  const requestId = options?.requestId ?? generateRequestId();
  const latency = randomLatency();

  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(resolve, latency);

    if (options?.signal) {
      options.signal.addEventListener("abort", () => {
        clearTimeout(timeout);
        reject(new DOMException("Aborted", "AbortError"));
      });
    }
  });

  let results: Product[];

  if (params.category && params.category !== "All") {
    results = getProductsByCategory(params.category);
  } else if (params.query) {
    results = searchProducts(params.query);
  } else {
    results = getProductsByCategory("All");
  }

  return {
    products: results,
    requestId,
    timestamp: Date.now(),
  };
}

export function createSearchController() {
  let currentRequestId = 0;
  let abortController: AbortController | null = null;

  return {
    search: async (params: SearchParams): Promise<SearchResponse> => {
      if (abortController) {
        abortController.abort();
      }

      abortController = new AbortController();
      currentRequestId = generateRequestId();
      console.log('🔍 Starting search with requestId:', currentRequestId);

      try {
        const response = await searchProductsApi(params, {
          signal: abortController.signal,
          requestId: currentRequestId  // Pass the same ID to the API
        });
        console.log('📦 Response received with requestId:', response.requestId, 'Expected:', currentRequestId);

        if (response.requestId !== currentRequestId) {
          console.log('❌ REJECTED: Stale response detected');
          throw new DOMException("Stale response discarded", "AbortError");
        }

        console.log('✅ ACCEPTED: Response matches current request');
        return response;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          console.log('⚠️ Request aborted:', error.message);
          throw error;
        }
        throw error;
      }
    },

    cancel: () => {
      if (abortController) {
        abortController.abort();
        abortController = null;
      }
    },

    getCurrentRequestId: () => currentRequestId,
  };
}

export type SearchController = ReturnType<typeof createSearchController>;