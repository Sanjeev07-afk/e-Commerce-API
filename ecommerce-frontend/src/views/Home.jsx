import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await api.get('/products/search?size=4');
        setFeaturedProducts(response.data.content || []);
      } catch (err) {
        console.error("Failed to load featured products:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="flex flex-col gap-16 py-4">
      {/* Premium Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.03] to-white/[0.01] p-12 lg:p-20 shadow-2xl backdrop-blur-md">
        <div className="absolute top-0 right-0 -z-10 h-72 w-72 rounded-full bg-indigo-500/10 blur-[100px]"></div>
        <div className="absolute bottom-0 left-0 -z-10 h-72 w-72 rounded-full bg-emerald-500/5 blur-[100px]"></div>

        <div className="max-w-2xl flex flex-col gap-6">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Welcome to Stellar E-Store</span>
          <h1 className="text-4xl lg:text-6xl font-black tracking-tight text-white leading-tight">
            Elevate Your Shopping <br />
            <span className="bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">Experience</span>
          </h1>
          <p className="text-base text-gray-400 leading-relaxed">
            Discover a curated collection of premium electronics, fashion, and everyday essentials. Fast shipping, secure transactions, and dedicated support.
          </p>
          <div className="flex gap-4 mt-4">
            <Link 
              to="/catalog" 
              className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-bold text-sm shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/30 hover:-translate-y-0.5 transition-all"
            >
              <i className="fa-solid fa-bag-shopping"></i> Shop Catalog
            </Link>
            <Link 
              to="/auth" 
              className="flex items-center gap-2 px-8 py-3.5 rounded-xl border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-white font-bold text-sm hover:-translate-y-0.5 transition-all"
            >
              Join Store
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products Grid */}
      <section className="flex flex-col gap-8">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold text-white tracking-tight">New Arrivals</h2>
            <p className="text-xs text-gray-400">Check out some of our newest catalog items</p>
          </div>
          <Link to="/catalog" className="text-sm font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 group transition-colors">
            View All Products <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-10 w-10 rounded-full border-4 border-white/10 border-t-indigo-500 animate-spin"></div>
          </div>
        ) : featuredProducts.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No products currently available.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Feature Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="flex flex-col gap-3 p-8 rounded-2xl border border-white/5 bg-white/[0.01]">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
            <i className="fa-solid fa-truck-fast text-xl"></i>
          </div>
          <h3 className="text-lg font-bold text-white">Express Delivery</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            Free shipping on orders over $150. Tracked delivery straight to your shipping address.
          </p>
        </div>

        <div className="flex flex-col gap-3 p-8 rounded-2xl border border-white/5 bg-white/[0.01]">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
            <i className="fa-solid fa-shield-halved text-xl"></i>
          </div>
          <h3 className="text-lg font-bold text-white">Secure checkout</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            Multi-tiered transactions using state-of-the-art secure payment channels. Your details are safe.
          </p>
        </div>

        <div className="flex flex-col gap-3 p-8 rounded-2xl border border-white/5 bg-white/[0.01]">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
            <i className="fa-solid fa-headset text-xl"></i>
          </div>
          <h3 className="text-lg font-bold text-white">24/7 Support</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            Got questions? Reach our dedicated support team around the clock for any shipping or catalog inquiries.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Home;
