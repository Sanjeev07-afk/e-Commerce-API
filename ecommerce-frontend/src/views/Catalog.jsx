import React, { useEffect, useState } from 'react';
import { api } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

const Catalog = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(true);

  // Load categories and products on component mount
  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data || []);
    } catch (err) {
      console.error("Failed to load categories:", err.message);
    }
  };

  const fetchProducts = async (catId = selectedCategory, kw = keyword, min = minPrice, max = maxPrice) => {
    setLoading(true);
    try {
      let params = [];
      if (kw) params.push(`keyword=${encodeURIComponent(kw)}`);
      if (catId) params.push(`categoryId=${catId}`);
      if (min) params.push(`minPrice=${min}`);
      if (max) params.push(`maxPrice=${max}`);

      const queryString = params.length ? `?${params.join('&')}` : '';
      const response = await api.get(`/products/search${queryString}`);
      setProducts(response.data.content || []);
    } catch (err) {
      console.error("Failed to load products:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    fetchProducts(catId, keyword, minPrice, maxPrice);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts(selectedCategory, keyword, minPrice, maxPrice);
  };

  const applyFilters = () => {
    fetchProducts(selectedCategory, keyword, minPrice, maxPrice);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8">
      {/* Filters Sidebar */}
      <aside className="flex flex-col gap-6 p-6 rounded-2xl border border-white/5 bg-white/[0.02] h-fit lg:sticky lg:top-24">
        <div>
          <h3 className="text-base font-bold text-white mb-4">Categories</h3>
          <div className="flex flex-col gap-1.5">
            <button 
              onClick={() => handleCategorySelect(null)}
              className={`flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-left text-sm font-semibold transition-all ${
                selectedCategory === null 
                  ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>All Products</span>
              <i className="fa-solid fa-chevron-right text-[10px]"></i>
            </button>
            {categories.map(cat => (
              <button 
                key={cat.id}
                onClick={() => handleCategorySelect(cat.id)}
                className={`flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-left text-sm font-semibold transition-all ${
                  selectedCategory === cat.id 
                    ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{cat.name}</span>
                <i className="fa-solid fa-chevron-right text-[10px]"></i>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-white/5 pt-6">
          <h3 className="text-base font-bold text-white mb-4">Refine Price</h3>
          <div className="flex flex-col gap-3">
            <input 
              type="number" 
              placeholder="Min Price"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <input 
              type="number" 
              placeholder="Max Price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button 
              onClick={applyFilters}
              className="w-full py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/20 transition-all mt-2"
            >
              Apply Filter
            </button>
          </div>
        </div>
      </aside>

      {/* Main Listings */}
      <div className="flex flex-col gap-6">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-4 p-4 rounded-2xl border border-white/5 bg-white/[0.02]">
          <div className="relative flex-grow">
            <input 
              type="text" 
              placeholder="Search for products, brands..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/[0.02] border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-4 text-gray-500"></i>
          </div>
          <button type="submit" className="px-8 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/20 transition-all">
            Search
          </button>
        </form>

        {/* Catalog Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-96">
            <div className="h-10 w-10 rounded-full border-4 border-white/10 border-t-indigo-500 animate-spin"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-96 border border-white/5 rounded-2xl bg-white/[0.01] p-8">
            <i className="fa-solid fa-box-open text-5xl text-gray-600 mb-4 animate-bounce"></i>
            <h3 className="text-lg font-bold text-white mb-2">No Products Found</h3>
            <p className="text-xs text-gray-400 text-center max-w-xs">
              We couldn't find any products matching your selection. Try clearing filters or refining your search term.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Catalog;
