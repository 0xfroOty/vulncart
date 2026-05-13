import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  { name: 'Electronics', slug: 'electronics', icon: '💻', color: 'bg-blue-50 text-blue-600' },
  { name: 'Clothing', slug: 'clothing', icon: '👕', color: 'bg-pink-50 text-pink-600' },
  { name: 'Home & Living', slug: 'home-living', icon: '🏠', color: 'bg-green-50 text-green-600' },
  { name: 'Sports', slug: 'sports-fitness', icon: '⚽', color: 'bg-orange-50 text-orange-600' },
  { name: 'Books', slug: 'books', icon: '📚', color: 'bg-purple-50 text-purple-600' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/products?featured=true&limit=8')
      .then(res => setFeatured(res.data.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-enter">
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-5xl md:text-6xl font-bold mb-6">
            Shop Everything,<br />
            <span className="text-indigo-300">Delivered Fast</span>
          </h1>
          <p className="text-indigo-200 text-lg mb-8 max-w-xl mx-auto">
            Thousands of products across electronics, fashion, home goods and more. Free shipping on orders over $100.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/products" className="bg-white text-indigo-900 font-semibold px-8 py-3.5 rounded-xl hover:bg-indigo-50 transition-colors">
              Shop Now
            </Link>
            <Link to="/products?featured=true" className="border-2 border-white/30 text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors">
              View Deals
            </Link>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <div className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { icon: '🚚', title: 'Free Shipping', desc: 'On orders over $100' },
              { icon: '🔒', title: 'Secure Checkout', desc: '256-bit SSL encryption' },
              { icon: '↩️', title: 'Easy Returns', desc: '30-day return policy' },
              { icon: '⭐', title: '5-Star Support', desc: '24/7 customer service' },
            ].map(b => (
              <div key={b.title} className="flex items-center gap-3">
                <span className="text-2xl">{b.icon}</span>
                <div className="text-left">
                  <p className="text-sm font-semibold text-gray-900">{b.title}</p>
                  <p className="text-xs text-gray-500">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-bold text-gray-900">Shop by Category</h2>
          <Link to="/products" className="text-sm text-indigo-600 font-medium hover:underline">View all →</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {CATEGORIES.map(cat => (
            <Link key={cat.slug} to={`/products?category=${cat.slug}`}
              className="card p-5 text-center hover:shadow-md transition-shadow hover:-translate-y-0.5 duration-200">
              <div className={`w-12 h-12 rounded-xl ${cat.color} flex items-center justify-center text-2xl mx-auto mb-3`}>
                {cat.icon}
              </div>
              <p className="text-sm font-semibold text-gray-800">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-gray-900">Featured Products</h2>
            <p className="text-gray-500 text-sm mt-1">Handpicked deals just for you</p>
          </div>
          <Link to="/products" className="text-sm text-indigo-600 font-medium hover:underline">See all →</Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card overflow-hidden animate-pulse">
                <div className="bg-gray-200 aspect-square" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {featured.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* Promo Banner */}
      <section className="bg-amber-50 border-y border-amber-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="badge bg-amber-100 text-amber-800 mb-2">Limited Time Offer</p>
            <h3 className="font-display text-2xl font-bold text-gray-900">Use code <span className="text-amber-600">SAVE10</span> for 10% off</h3>
            <p className="text-gray-600 text-sm mt-1">Minimum order $50. Ends soon.</p>
          </div>
          <Link to="/products" className="btn-primary whitespace-nowrap">Shop the Sale</Link>
        </div>
      </section>
    </div>
  );
}
