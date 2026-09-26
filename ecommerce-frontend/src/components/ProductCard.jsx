import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth, api } from '../context/AuthContext';

const ProductCard = ({ product }) => {
  const { token, syncCartCount, showToast } = useAuth();

  const handleAddToCart = async (e) => {
    e.preventDefault(); // Prevent navigating to detail page if button clicked
    if (!token) {
      showToast('Please log in to add items to your cart', 'error');
      return;
    }

    try {
      await api.post('/cart', { productId: product.id, quantity: 1 });
      showToast('Added to Cart!');
      syncCartCount();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add item to cart', 'error');
    }
  };

  const imageSrc = product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : null;

  return (
    <div className="group flex flex-col h-full bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden hover:border-indigo-500/50 hover:shadow-2xl hover:shadow-indigo-500/5 hover:-translate-y-1 transition-all duration-300">
      {/* Product Image Wrapper */}
      <Link to={`/product/${product.id}`} className="relative h-48 w-full overflow-hidden bg-black/30 border-b border-white/5 flex items-center justify-center">
        {imageSrc ? (
          <img 
            src={imageSrc} 
            alt={product.name} 
            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500" 
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-500 gap-2">
            <i className="fa-regular fa-image text-4xl group-hover:scale-110 transition-transform"></i>
            <span className="text-xs uppercase tracking-wider font-semibold">No Image</span>
          </div>
        )}
        <div className="absolute top-3 right-3">
          {product.quantity > 0 ? (
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
              In Stock ({product.quantity})
            </span>
          ) : (
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-red-500/10 text-red-400 border border-red-500/20 uppercase">
              Out of stock
            </span>
          )}
        </div>
      </Link>

      {/* Product Info */}
      <div className="flex flex-col flex-grow p-5">
        <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-widest mb-1.5">{product.categoryName}</span>
        
        <Link to={`/product/${product.id}`} className="text-base font-bold text-white hover:text-indigo-400 transition-colors line-clamp-1 mb-2">
          {product.name}
        </Link>
        
        <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-4 flex-grow h-8">
          {product.description}
        </p>

        {/* Card Footer */}
        <div className="flex items-center justify-between mt-auto">
          <span className="text-lg font-extrabold text-emerald-400">${product.price.toFixed(2)}</span>
          <button 
            onClick={handleAddToCart}
            disabled={product.quantity <= 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
          >
            <i className="fa-solid fa-cart-plus"></i> Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
