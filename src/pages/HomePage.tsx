import { Link } from "react-router-dom";
import { products, getFeaturedProducts, getNewProducts, categories } from "../data/products";

export function HomePage() {
  const featuredProducts = getFeaturedProducts().slice(0, 8);
  const newProducts = getNewProducts().slice(0, 8);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/homepage" className="text-2xl font-bold text-green-600">
                FreshCart
              </Link>
              <nav className="hidden md:flex items-center gap-6">
                {categories.map((cat) => (
                  <Link
                    key={cat}
                    to={`/search?category=${encodeURIComponent(cat)}`}
                    className="text-gray-600 hover:text-green-600 font-medium transition-colors"
                  >
                    {cat}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <Link
                to="/search"
                className="hidden sm:block px-4 py-2 bg-gray-100 rounded-lg text-gray-600 hover:bg-gray-200 transition-colors"
              >
                🔍 Search
              </Link>
              <Link
                to="/cart"
                className="relative px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Cart
              </Link>
              <Link
                to="/login"
                className="px-4 py-2 text-gray-600 hover:text-green-600 font-medium transition-colors"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="relative bg-gradient-to-r from-green-600 to-green-700 text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
            <div className="max-w-2xl">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Fresh Groceries Delivered
              </h1>
              <p className="text-lg sm:text-xl text-green-100 mb-8 max-w-lg">
                Get farm-fresh produce, organic essentials, and pantry staples delivered to your door in under 2 hours.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/search"
                  className="px-8 py-3 bg-white text-green-600 font-semibold rounded-lg hover:bg-green-50 transition-colors"
                >
                  Shop Now
                </Link>
                <Link
                  to="/search?category=Fruits"
                  className="px-8 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-green-800 transition-colors"
                >
                  Browse Produce
                </Link>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 right-0 hidden lg:block opacity-10">
            <svg width="400" height="400" viewBox="0 0 100 100" fill="currentColor">
              <circle cx="50" cy="50" r="40" />
            </svg>
          </div>
        </section>

        <section className="py-12 sm:py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Featured Products</h2>
              <Link
                to="/search?featured=true"
                className="text-green-600 hover:text-green-700 font-medium"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">New Arrivals</h2>
              <Link
                to="/search?new=true"
                className="text-green-600 hover:text-green-700 font-medium"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-6">
              {newProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8">Shop by Category</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
              {categories.slice(1).map((category) => (
                <Link
                  key={category}
                  to={`/search?category=${encodeURIComponent(category)}`}
                  className="group flex flex-col items-center p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-3 group-hover:bg-green-200 transition-colors">
                    <span className="text-3xl">{getCategoryIcon(category)}</span>
                  </div>
                  <span className="text-center font-medium text-gray-700 group-hover:text-green-600 transition-colors">
                    {category}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-green-600 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Start Shopping?</h2>
            <p className="text-lg text-green-100 mb-8 max-w-2xl mx-auto">
              Join thousands of happy customers getting fresh groceries delivered fast.
            </p>
            <Link
              to="/search"
              className="inline-block px-8 py-3 bg-white text-green-600 font-semibold rounded-lg hover:bg-green-50 transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-white font-semibold mb-4">FreshCart</h3>
              <p className="text-sm">Fresh groceries delivered to your door.</p>
            </div>
            <div>
              <h4 className="text-white font-medium mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/search" className="hover:text-white transition-colors">Shop</Link></li>
                <li><Link to="/cart" className="hover:text-white transition-colors">Cart</Link></li>
                <li><Link to="/checkout" className="hover:text-white transition-colors">Checkout</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-medium mb-4">Categories</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/search?category=Fruits" className="hover:text-white transition-colors">Fruits</Link></li>
                <li><Link to="/search?category=Vegetables" className="hover:text-white transition-colors">Vegetables</Link></li>
                <li><Link to="/search?category=Dairy & Eggs" className="hover:text-white transition-colors">Dairy & Eggs</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-medium mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">FAQs</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            © 2024 FreshCart. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

function ProductCard({ product }: { product: typeof products[0] }) {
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
        <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-green-600 transition-colours line-clamp-1">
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

function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    "Fruits": "🍎",
    "Vegetables": "🥕",
    "Dairy & Eggs": "🥛",
    "Meat & Seafood": "🥩",
    "Bakery": "🍞",
    "Pantry": "🫙",
    "Snacks": "🍫",
  };
  return icons[category] || "📦";
}