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

function randomLatency(min = 200, max = 1200): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export async function searchProductsApi(
  params: SearchParams,
  options?: { signal?: AbortSignal }
): Promise<SearchResponse> {
  const requestId = generateRequestId();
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
      const requestId = generateRequestId();
      currentRequestId = requestId;

      try {
        const response = await searchProductsApi(params, { signal: abortController.signal });
        
        if (response.requestId !== currentRequestId) {
          throw new DOMException("Stale response discarded", "AbortError");
        }
        
        return response;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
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