export interface HeroSlide {
  eyebrow: string;
  title: string;
  description: string;
  button: string;
  image: string;
  background: string;
}

export interface Category {
  name: string;
  icon: string;
  count: string;
  color: string;
}

export interface Product {
  id: string | number;
  name: string;
  category: string;
  price: number;
  unit: string;
  oldPrice: number;
  tag: string;
  rating: number;
  image: string;
  storeName?: string;
  stock?: number;
  isAvailable?: boolean;
}

export const slides: HeroSlide[] = [
  {
    eyebrow: "FRESHNESS YOU CAN TRUST",
    title: "Fresh groceries,\nstraight to your door.",
    description: "Shop fresh fruits, vegetables and everyday essentials. Quality groceries, delivered with care.",
    button: "Shop fresh groceries",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1400&auto=format&fit=crop&q=85",
    background: "linear-gradient(100deg, #102d20 0%, #173d2b 48%, #173d2b55 100%)",
  },
  {
    eyebrow: "GOOD FOOD, BETTER LIVING",
    title: "Eat better.\nLive a little greener.",
    description: "Discover handpicked organic produce and everyday essentials for a healthier lifestyle.",
    button: "Explore fresh picks",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1400&auto=format&fit=crop&q=85",
    background: "linear-gradient(100deg, #173b2b 0%, #244d34 48%, #244d3455 100%)",
  },
  {
    eyebrow: "DEALS MADE FOR YOU",
    title: "More freshness.\nLess spending.",
    description: "Enjoy exciting weekly offers on your favourite groceries. Fresh choices at better prices.",
    button: "Discover offers",
    image: "https://images.unsplash.com/photo-1543168256-418811576931?w=1400&auto=format&fit=crop&q=85",
    background: "linear-gradient(100deg, #293b20 0%, #40552b 48%, #40552b55 100%)",
  },
];

export const categories: Category[] = [
  { name: "Vegetables", icon: "🥬", count: "Fresh picks", color: "#eaf4df" },
  { name: "Fruits", icon: "🍇", count: "Nature's sweets", color: "#fff0e7" },
  { name: "Dairy", icon: "🥛", count: "Daily essentials", color: "#eaf2fa" },
  { name: "Meat & Fish", icon: "🐟", count: "Quality protein", color: "#fcebe9" },
  { name: "Bakery", icon: "🥐", count: "Freshly baked", color: "#fbf0dc" },
  { name: "Beverages", icon: "🥤", count: "Refresh yourself", color: "#eeeafa" },
];

export const products: Product[] = [
  {
    id: 1, name: "Fresh Red Tomatoes", category: "Vegetables",
    price: 45, unit: "500g", oldPrice: 55, tag: "10% OFF", rating: 4.8,
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 2, name: "Organic Green Broccoli", category: "Vegetables",
    price: 85, unit: "1 piece", oldPrice: 100, tag: "15% OFF", rating: 4.9,
    image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 3, name: "Sweet Fresh Oranges", category: "Fruits",
    price: 120, unit: "1 kg", oldPrice: 140, tag: "BEST SELLER", rating: 4.9,
    image: "https://images.unsplash.com/photo-1547514701-42782101795e?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 4, name: "Fresh Red Apples", category: "Fruits",
    price: 180, unit: "1 kg", oldPrice: 210, tag: "14% OFF", rating: 4.7,
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 5, name: "Farm Fresh Milk", category: "Dairy",
    price: 90, unit: "1 litre", oldPrice: 100, tag: "FRESH", rating: 4.8,
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 6, name: "Fresh Whole Fish", category: "Meat & Fish",
    price: 320, unit: "1 kg", oldPrice: 350, tag: "FRESH PICK", rating: 4.6,
    image: "https://images.unsplash.com/photo-1510130387422-82bed34b37e9?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 7, name: "Fresh Bakery Bread", category: "Bakery",
    price: 65, unit: "1 loaf", oldPrice: 75, tag: "POPULAR", rating: 4.7,
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 8, name: "Fresh Orange Juice", category: "Beverages",
    price: 110, unit: "1 bottle", oldPrice: 130, tag: "15% OFF", rating: 4.8,
    image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&auto=format&fit=crop&q=80",
  },
];