import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, api } from '../context/AuthContext';

const Wishlist = () => {
  const { syncCartCount, showToast } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const response = await api.get('/wishlist');
      setWishlist(response.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load wishlist details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveItem = async (wishlistItemId) => {
    try {
      await api.delete(`/wishlist/${wishlistItemId}`);
      showToast('Item removed from wishlist');
      setWishlist(prev => prev.filter(item => item.id !== wishlistItemId));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove item', 'error');
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      await api.post('/cart', { productId, quantity: 1 });
      showToast('Added to Cart!');
      syncCartCount();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add item to cart', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="h-10 w-10 rounded-full border-4 border-white/10 border-t-indigo-500 animate-spin"></div>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 border border-white/5 rounded-3xl bg-white/[0.01] p-8">
        <i className="fa-solid fa-heart-crack text-5xl text-gray-600 mb-4 animate-bounce"></i>
        <h3 className="text-lg font-bold text-white mb-2">Your Wishlist is Empty</h3>
        <p className="text-xs text-gray-400 text-center max-w-xs mb-6">
          Keep track of products you want to buy by saving them to your wishlist.
        </p>
        <Link to="/catalog" className="px-6 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/20 transition-all">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 bg-white/[0.01] border border-white/5 p-8 rounded-3xl shadow-xl backdrop-blur-md">
      <h2 className="text-2xl font-bold text-white tracking-tight border-b border-white/5 pb-4">My Wishlist</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {wishlist.map(item => (
          <div key={item.id} className="group flex flex-col h-full bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden hover:border-indigo-500/50 hover:shadow-2xl hover:shadow-indigo-500/5 hover:-translate-y-1 transition-all duration-300">
            {/* Wishlist Image Wrapper */}
            <Link to={`/product/${item.productId}`} className="h-48 w-full overflow-hidden bg-black/30 border-b border-white/5 flex items-center justify-center">
              <div className="flex flex-col items-center justify-center text-gray-500 gap-2">
                <i className="fa-regular fa-image text-4xl group-hover:scale-110 transition-transform"></i>
              </div>
            </Link>

            {/* Wishlist Info */}
            <div className="flex flex-col flex-grow p-5">
              <Link to={`/product/${item.productId}`} className="text-base font-bold text-white hover:text-indigo-400 transition-colors line-clamp-1 mb-3">
                {item.productName}
              </Link>
              
              <div className="flex items-center justify-between mt-auto">
                <span className="text-base font-extrabold text-emerald-400">${item.productPrice.toFixed(2)}</span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleRemoveItem(item.id)}
                    className="flex items-center justify-center h-8 w-8 rounded-xl bg-red-500/10 hover:bg-red-500 border border-red-500/20 hover:border-red-500 text-white transition-all"
                    title="Remove from wishlist"
                  >
                    <i className="fa-solid fa-heart-crack"></i>
                  </button>
                  <button 
                    onClick={() => handleAddToCart(item.productId)}
                    className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-500 hover:bg-indigo-600 hover:shadow-lg hover:shadow-indigo-500/20 transition-all"
                  >
                    <i className="fa-solid fa-cart-plus"></i> Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
