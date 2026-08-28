import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import { HomePage } from "./pages/HomePage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { CartPage } from "./pages/CartPage";
import { SearchPage } from "./pages/SearchPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { LoginPage } from "./pages/LoginPage";
import { useCartStore } from "./stores/cartStore";
import { products } from "./data/products";
import "./App.css";

function App() {
  const hydrate = useCartStore((state) => state.hydrate);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate cart on app mount to validate persisted items
  useEffect(() => {
    console.log('🚀 APP: Starting cart hydration...');
    hydrate(products);
    setIsHydrated(true);
    console.log('✅ APP: Cart hydration complete');
  }, [hydrate]);

  // Don't render routes until cart is validated
  if (!isHydrated) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>
        Loading...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/homepage" element={<HomePage />} />
        <Route path="/product/:productId" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;