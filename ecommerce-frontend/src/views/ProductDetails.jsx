import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth, api } from '../context/AuthContext';

const ProductDetails = () => {
  const { id } = useParams();
  const { token, syncCartCount, showToast } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Review inputs
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const fetchProductDetails = async () => {
    setLoading(true);
    try {
      const prodRes = await api.get(`/products/${id}`);
      setProduct(prodRes.data);
      
      const revRes = await api.get(`/products/${id}/reviews`);
      setReviews(revRes.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load product details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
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

  const handleAddToWishlist = async () => {
    if (!token) {
      showToast('Please log in to add items to your wishlist', 'error');
      return;
    }
    try {
      await api.post(`/wishlist/${product.id}`);
      showToast('Added to Wishlist!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add item to wishlist', 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post(`/products/${id}/reviews`, { rating, comment });
      showToast('Review submitted successfully!');
      setComment('');
      setRating(5);
      
      // Reload reviews
      const revRes = await api.get(`/products/${id}/reviews`);
      setReviews(revRes.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit review', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="h-10 w-10 rounded-full border-4 border-white/10 border-t-indigo-500 animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center text-gray-400 py-12">
        <h3 className="text-lg font-bold text-white mb-2">Product Not Found</h3>
        <Link to="/catalog" className="text-indigo-400 hover:underline">Back to Catalog</Link>
      </div>
    );
  }

  const imageSrc = product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : null;

  return (
    <div className="flex flex-col gap-12">
      {/* Product Details Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 bg-white/[0.01] border border-white/5 p-8 rounded-3xl shadow-xl backdrop-blur-md">
        {/* Product Image Wrapper */}
        <div className="flex items-center justify-center p-6 bg-black/30 border border-white/5 rounded-2xl h-[350px] md:h-[450px] overflow-hidden">
          {imageSrc ? (
            <img src={imageSrc} alt={product.name} className="max-h-full max-w-full object-contain" />
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-600 gap-3">
              <i className="fa-regular fa-image text-7xl"></i>
              <span className="text-sm uppercase tracking-wider font-semibold">No Image Available</span>
            </div>
          )}
        </div>

        {/* Product Meta */}
        <div className="flex flex-col justify-between py-2">
          <div>
            <span className="text-xs uppercase font-bold text-indigo-400 tracking-widest">{product.categoryName}</span>
            <h1 className="text-3xl lg:text-4xl font-extrabold text-white mt-2 mb-4 leading-tight">{product.name}</h1>
            <p className="text-sm text-gray-400 leading-relaxed mb-6">{product.description}</p>
            
            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-black text-emerald-400">${product.price.toFixed(2)}</span>
              {product.quantity > 0 ? (
                <span className="text-xs font-bold px-3 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                  In Stock ({product.quantity})
                </span>
              ) : (
                <span className="text-xs font-bold px-3 py-1 rounded-md bg-red-500/10 text-red-400 border border-red-500/20 uppercase">
                  Out of stock
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <button 
              onClick={handleAddToWishlist}
              className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-white font-bold text-sm transition-all"
            >
              <i className="fa-solid fa-heart text-red-400"></i> Add to Wishlist
            </button>
            <button 
              onClick={handleAddToCart}
              disabled={product.quantity <= 0}
              className="flex-grow flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-bold text-sm shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/30 disabled:bg-gray-800 disabled:text-gray-500 disabled:shadow-none hover:-translate-y-0.5 disabled:translate-y-0 transition-all duration-200"
            >
              <i className="fa-solid fa-cart-shopping"></i> Add to Cart
            </button>
          </div>
        </div>
      </div>

      {/* Product Reviews Section */}
      <div className="border-t border-white/5 pt-12">
        <h2 className="text-2xl font-bold text-white mb-6">Customer Reviews</h2>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-12">
          
          {/* Write a Review Card */}
          <div>
            {token ? (
              <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.01]">
                <h3 className="text-lg font-bold text-white mb-4">Write a Review</h3>
                <form onSubmit={handleReviewSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-400 font-semibold">Rating (1 to 5 Stars)</label>
                    <select 
                      value={rating}
                      onChange={(e) => setRating(parseInt(e.target.value))}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    >
                      <option value="5">5 Stars (Excellent)</option>
                      <option value="4">4 Stars (Good)</option>
                      <option value="3">3 Stars (Average)</option>
                      <option value="2">2 Stars (Poor)</option>
                      <option value="1">1 Star (Very Poor)</option>
                    </select>
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-400 font-semibold">Your Review</label>
                    <textarea 
                      placeholder="Tell us what you think about the product..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white h-28 focus:outline-none focus:border-indigo-500 transition-colors"
                    ></textarea>
                  </div>

                  <button type="submit" className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/20 transition-all mt-2">
                    Submit Review
                  </button>
                </form>
              </div>
            ) : (
              <p className="text-sm text-gray-400 p-6 rounded-2xl border border-dashed border-white/10 text-center">
                Please <Link to="/auth" className="text-indigo-400 hover:underline font-bold">Log In</Link> to share your review.
              </p>
            )}
          </div>

          {/* List of Reviews */}
          <div className="flex flex-col gap-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-500 py-6">No reviews yet for this product. Be the first to share your thoughts!</p>
            ) : (
              reviews.map(rev => {
                // Generate star elements
                const stars = [];
                for (let i = 1; i <= 5; i++) {
                  stars.push(
                    <i 
                      key={i} 
                      className={`fa-solid fa-star ${i <= rev.rating ? 'text-yellow-500' : 'text-gray-700'} text-sm`}
                    ></i>
                  );
                }

                return (
                  <div key={rev.id} className="p-5 rounded-2xl border border-white/5 bg-white/[0.01] flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{rev.userName}</span>
                      <div className="flex gap-1">{stars}</div>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">{rev.comment}</p>
                    <small className="text-[10px] text-gray-500 self-end mt-1">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                );
              })
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
