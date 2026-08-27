export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  image: string;
  category: string;
  stock: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  isFeatured?: boolean;
  isNew?: boolean;
}

export const products: Product[] = [
  {
    id: "1",
    name: "Organic Bananas",
    description: "Fresh organic bananas sourced from local farms. Perfect for smoothies, baking, or a healthy snack.",
    price: 2.99,
    originalPrice: 3.99,
    discount: 25,
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop",
    category: "Fruits",
    stock: 50,
    rating: 4.5,
    reviewCount: 128,
    tags: ["organic", "fresh", "healthy"],
    isFeatured: true,
    isNew: false,
  },
  {
    id: "2",
    name: "Fresh Strawberries",
    description: "Sweet and juicy strawberries, hand-picked at peak ripeness. Great for desserts or eating fresh.",
    price: 4.99,
    originalPrice: 5.99,
    discount: 17,
    image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&h=400&fit=crop",
    category: "Fruits",
    stock: 30,
    rating: 4.8,
    reviewCount: 95,
    tags: ["organic", "fresh", "seasonal"],
    isFeatured: true,
    isNew: true,
  },
  {
    id: "3",
    name: "Organic Avocados",
    description: "Creamy ripe avocados, perfect for guacamole, toast, or salads. Rich in healthy fats.",
    price: 3.49,
    originalPrice: 4.49,
    discount: 22,
    image: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&h=400&fit=crop",
    category: "Fruits",
    stock: 25,
    rating: 4.6,
    reviewCount: 87,
    tags: ["organic", "healthy", "keto"],
    isFeatured: false,
    isNew: false,
  },
  {
    id: "4",
    name: "Free-Range Eggs (12 pack)",
    description: "Farm-fresh free-range eggs from happy hens. Rich golden yolks and superior taste.",
    price: 5.99,
    originalPrice: 6.99,
    discount: 14,
    image: "https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?w=400&h=400&fit=crop",
    category: "Dairy & Eggs",
    stock: 40,
    rating: 4.7,
    reviewCount: 203,
    tags: ["organic", "protein", "breakfast"],
    isFeatured: true,
    isNew: false,
  },
  {
    id: "5",
    name: "Greek Yogurt Plain",
    description: "Thick and creamy Greek yogurt, high in protein. Perfect for breakfast or cooking.",
    price: 3.99,
    originalPrice: 4.49,
    discount: 11,
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=400&fit=crop",
    category: "Dairy & Eggs",
    stock: 35,
    rating: 4.4,
    reviewCount: 76,
    tags: ["protein", "healthy", "breakfast"],
    isFeatured: false,
    isNew: true,
  },
  {
    id: "6",
    name: "Artisan Sourdough Bread",
    description: "Traditional sourdough with crispy crust and soft interior. Made with organic flour.",
    price: 4.99,
    originalPrice: 5.99,
    discount: 17,
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=400&fit=crop",
    category: "Bakery",
    stock: 20,
    rating: 4.9,
    reviewCount: 142,
    tags: ["artisan", "fresh", "organic"],
    isFeatured: true,
    isNew: false,
  },
  {
    id: "7",
    name: "Organic Baby Spinach",
    description: "Tender baby spinach leaves, triple-washed and ready to eat. Great for salads and smoothies.",
    price: 3.49,
    originalPrice: 3.99,
    discount: 13,
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop",
    category: "Vegetables",
    stock: 45,
    rating: 4.3,
    reviewCount: 64,
    tags: ["organic", "healthy", "salad"],
    isFeatured: false,
    isNew: false,
  },
  {
    id: "8",
    name: "Cherry Tomatoes",
    description: "Sweet cherry tomatoes on the vine. Bursting with flavor, perfect for snacking or salads.",
    price: 3.99,
    originalPrice: 4.99,
    discount: 20,
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400&h=400&fit=crop",
    category: "Vegetables",
    stock: 30,
    rating: 4.6,
    reviewCount: 89,
    tags: ["fresh", "salad", "snack"],
    isFeatured: true,
    isNew: true,
  },
  {
    id: "9",
    name: "Organic Chicken Breast",
    description: "Free-range organic chicken breast, antibiotic-free. Lean protein for healthy meals.",
    price: 12.99,
    originalPrice: 15.99,
    discount: 19,
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400&h=400&fit=crop",
    category: "Meat & Seafood",
    stock: 15,
    rating: 4.7,
    reviewCount: 112,
    tags: ["organic", "protein", "healthy"],
    isFeatured: false,
    isNew: false,
  },
  {
    id: "10",
    name: "Wild-Caught Salmon",
    description: "Premium wild-caught Alaskan salmon. Rich in omega-3s, sustainably sourced.",
    price: 18.99,
    originalPrice: 22.99,
    discount: 17,
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&h=400&fit=crop",
    category: "Meat & Seafood",
    stock: 10,
    rating: 4.8,
    reviewCount: 78,
    tags: ["wild-caught", "omega-3", "healthy"],
    isFeatured: true,
    isNew: false,
  },
  {
    id: "11",
    name: "Organic Whole Milk",
    description: "Creamy whole milk from grass-fed cows. No added hormones or antibiotics.",
    price: 4.49,
    originalPrice: 5.49,
    discount: 18,
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop",
    category: "Dairy & Eggs",
    stock: 25,
    rating: 4.5,
    reviewCount: 156,
    tags: ["organic", "calcium", "breakfast"],
    isFeatured: false,
    isNew: false,
  },
  {
    id: "12",
    name: "Almond Butter",
    description: "Smooth almond butter made from roasted almonds. No added sugar or oils.",
    price: 7.99,
    originalPrice: 9.99,
    discount: 20,
    image: "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=400&h=400&fit=crop",
    category: "Pantry",
    stock: 20,
    rating: 4.6,
    reviewCount: 92,
    tags: ["healthy", "protein", "vegan"],
    isFeatured: false,
    isNew: true,
  },
  {
    id: "13",
    name: "Quinoa Organic",
    description: "Premium organic quinoa, complete protein. Gluten-free and versatile for meals.",
    price: 6.99,
    originalPrice: 8.49,
    discount: 18,
    image: "https://images.unsplash.com/photo-1586201375861-081635646475?w=400&h=400&fit=crop",
    category: "Pantry",
    stock: 30,
    rating: 4.4,
    reviewCount: 67,
    tags: ["organic", "protein", "gluten-free"],
    isFeatured: false,
    isNew: false,
  },
  {
    id: "14",
    name: "Honey Raw Organic",
    description: "Raw unfiltered organic honey. Natural sweetener with antioxidants and enzymes.",
    price: 8.99,
    originalPrice: 10.99,
    discount: 18,
    image: "https://images.unsplash.com/photo-1587049352851-8d4e89133924?w=400&h=400&fit=crop",
    category: "Pantry",
    stock: 18,
    rating: 4.7,
    reviewCount: 134,
    tags: ["organic", "natural", "healthy"],
    isFeatured: true,
    isNew: false,
  },
  {
    id: "15",
    name: "Dark Chocolate 85%",
    description: "Premium dark chocolate with 85% cacao. Rich flavor, low sugar, antioxidant-rich.",
    price: 4.99,
    originalPrice: 5.99,
    discount: 17,
    image: "https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=400&h=400&fit=crop",
    category: "Snacks",
    stock: 35,
    rating: 4.6,
    reviewCount: 88,
    tags: ["vegan", "healthy", "antioxidants"],
    isFeatured: false,
    isNew: true,
  },
  {
    id: "16",
    name: "Mixed Nuts Deluxe",
    description: "Premium mix of almonds, cashews, pistachios, and macadamias. Lightly roasted, unsalted.",
    price: 11.99,
    originalPrice: 14.99,
    discount: 20,
    image: "https://images.unsplash.com/photo-1502473349162-8b8c25e3e8b5?w=400&h=400&fit=crop",
    category: "Snacks",
    stock: 22,
    rating: 4.8,
    reviewCount: 145,
    tags: ["healthy", "protein", "snack"],
    isFeatured: true,
    isNew: false,
  },
];

export const categories = [
  "All",
  "Fruits",
  "Vegetables",
  "Dairy & Eggs",
  "Meat & Seafood",
  "Bakery",
  "Pantry",
  "Snacks",
];

export const getProductById = (id: string): Product | undefined => {
  return products.find((p) => p.id === id);
};

export const getProductsByCategory = (category: string): Product[] => {
  if (category === "All") return products;
  return products.filter((p) => p.category === category);
};

export const getFeaturedProducts = (): Product[] => {
  return products.filter((p) => p.isFeatured);
};

export const getNewProducts = (): Product[] => {
  return products.filter((p) => p.isNew);
};

export const searchProducts = (query: string): Product[] => {
  const lowercaseQuery = query.toLowerCase();
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(lowercaseQuery) ||
      p.description.toLowerCase().includes(lowercaseQuery) ||
      p.category.toLowerCase().includes(lowercaseQuery) ||
      p.tags.some((tag) => tag.toLowerCase().includes(lowercaseQuery))
  );
};