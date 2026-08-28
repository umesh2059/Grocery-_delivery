import { Link } from "react-router-dom";
import { products, getFeaturedProducts } from "../data/products";
import { useCartStore } from "../stores/cartStore";
import { useState } from "react";

export function HomePage() {
  const exclusiveOffers = getFeaturedProducts().slice(0, 2);
  const bestSelling = products.slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header with Location */}
      <header className="bg-white border-b border-gray-100 px-4 pt-3 pb-4 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="text-gray-600">📍</span>
            <span className="font-medium text-gray-800">Dhaka, Banassre</span>
          </div>

          {/* Search Bar */}
          <Link
            to="/search"
            className="flex items-center gap-3 bg-gray-100 rounded-xl px-4 py-3 md:w-96 md:flex-initial"
          >
            <span className="text-gray-500">🔍</span>
            <span className="text-gray-500">Search Store</span>
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4">
        {/* Promo Banner */}
        <section className="mt-4 mb-6">
          <div className="bg-gradient-to-r from-orange-50 to-green-50 rounded-2xl p-6 relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Fresh Vegetables</h2>
              <p className="text-green-600 font-semibold">Get Up To 40% OFF</p>
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-1/2 flex items-center justify-end pr-4">
              <img
                src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=200&h=200&fit=crop"
                alt="Vegetables"
                className="w-32 h-32 object-contain"
              />
            </div>
            {/* Pagination dots */}
            <div className="flex gap-1.5 justify-center mt-4">
              <div className="w-2 h-2 rounded-full bg-green-600"></div>
              <div className="w-2 h-2 rounded-full bg-gray-300"></div>
              <div className="w-2 h-2 rounded-full bg-gray-300"></div>
            </div>
          </div>
        </section>

        {/* Exclusive Offer */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Exclusive Offer</h3>
            <Link to="/search?featured=true" className="text-green-600 font-medium text-sm">
              See all
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {exclusiveOffers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Best Selling */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Best Selling</h3>
            <Link to="/search" className="text-green-600 font-medium text-sm">
              See all
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {bestSelling.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Groceries Categories */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Groceries</h3>
            <Link to="/search" className="text-green-600 font-medium text-sm">
              See all
            </Link>
          </div>

          {/* Category Pills */}
          <div className="flex gap-3 mb-4 overflow-x-auto pb-2 md:flex-wrap">
            <Link
              to="/search?category=Pulses"
              className="flex items-center gap-2 bg-orange-50 rounded-2xl px-4 py-3 flex-shrink-0"
            >
              <img
                src="https://images.unsplash.com/photo-1586201375861-081635646475?w=60&h=60&fit=crop"
                alt="Pulses"
                className="w-12 h-12 rounded-full object-cover"
              />
              <span className="font-semibold text-gray-900">Pulses</span>
            </Link>
            <Link
              to="/search?category=Rice"
              className="flex items-center gap-2 bg-blue-50 rounded-2xl px-4 py-3 flex-shrink-0"
            >
              <img
                src="https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=60&h=60&fit=crop"
                alt="Rice"
                className="w-12 h-12 rounded-full object-cover"
              />
              <span className="font-semibold text-gray-900">Rice</span>
            </Link>
          </div>

          {/* Meat Products */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {products.filter(p => p.category === "Meat & Seafood").slice(0, 2).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}

function ProductCard({ product }: { product: typeof products[0] }) {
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
        <Link to="/homepage" className="flex flex-col items-center gap-1 text-green-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="text-xs font-medium">Shop</span>
        </Link>

        <Link to="/search" className="flex flex-col items-center gap-1 text-gray-500">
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
