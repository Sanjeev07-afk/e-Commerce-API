import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, api } from '../context/AuthContext';

const Cart = () => {
  const navigate = useNavigate();
  const { syncCartCount, showToast } = useAuth();
  
  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    loadCartAndAddresses();
  }, []);

  const loadCartAndAddresses = async () => {
    setLoading(true);
    try {
      const cartRes = await api.get('/cart');
      setCart(cartRes.data);

      const addrRes = await api.get('/addresses');
      setAddresses(addrRes.data || []);
      if (addrRes.data.length > 0) {
        setSelectedAddressId(addrRes.data[0].id);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load cart details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleQtyUpdate = async (productId, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(productId);
      return;
    }
    try {
      await api.put(`/cart/items/${productId}?quantity=${newQty}`);
      // Reload cart state
      const cartRes = await api.get('/cart');
      setCart(cartRes.data);
      syncCartCount();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update quantity', 'error');
    }
  };

  const handleRemoveItem = async (productId) => {
    try {
      await api.delete(`/cart/items/${productId}`);
      showToast('Item removed from cart');
      // Reload cart state
      const cartRes = await api.get('/cart');
      setCart(cartRes.data);
      syncCartCount();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove item', 'error');
    }
  };

  const handleClearCart = async () => {
    try {
      await api.delete('/cart');
      showToast('Cart cleared');
      setCart(prev => ({ ...prev, cartItems: [], totalPrice: 0 }));
      syncCartCount();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to clear cart', 'error');
    }
  };

  const handleCheckoutSubmit = async () => {
    if (!selectedAddressId) {
      showToast('Please select a shipping address', 'error');
      return;
    }
    
    setCheckoutLoading(true);
    try {
      await api.post('/orders/checkout', { addressId: parseInt(selectedAddressId) });
      showToast('Order placed successfully! Transaction confirmed.');
      syncCartCount();
      navigate('/orders');
    } catch (err) {
      showToast(err.response?.data?.message || 'Checkout failed', 'error');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="h-10 w-10 rounded-full border-4 border-white/10 border-t-indigo-500 animate-spin"></div>
      </div>
    );
  }

  if (!cart || cart.cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 border border-white/5 rounded-3xl bg-white/[0.01] p-8">
        <i className="fa-solid fa-basket-shopping text-5xl text-gray-600 mb-4 animate-bounce"></i>
        <h3 className="text-lg font-bold text-white mb-2">Your Cart is Empty</h3>
        <p className="text-xs text-gray-400 text-center max-w-xs mb-6">
          Looks like you haven't added anything to your cart yet. Check out our catalog to get started.
        </p>
        <Link to="/catalog" className="px-6 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/20 transition-all">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 bg-white/[0.01] border border-white/5 p-8 rounded-3xl shadow-xl backdrop-blur-md">
      <h2 className="text-2xl font-bold text-white tracking-tight border-b border-white/5 pb-4">Your Shopping Cart</h2>

      {/* Cart Items Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-gray-400 font-semibold">
              <th className="py-4 px-2">Product</th>
              <th className="py-4 px-2">Price</th>
              <th className="py-4 px-2">Quantity</th>
              <th className="py-4 px-2">Subtotal</th>
              <th className="py-4 px-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {cart.cartItems.map(item => (
              <tr key={item.productId} className="text-sm">
                <td className="py-5 px-2 font-bold text-white">{item.productName}</td>
                <td className="py-5 px-2 text-gray-400">${(item.price / item.quantity).toFixed(2)}</td>
                <td className="py-5 px-2">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleQtyUpdate(item.productId, item.quantity - 1)}
                      className="h-8 w-8 rounded-lg bg-white/5 hover:bg-indigo-500 border border-white/10 hover:border-indigo-500 flex items-center justify-center font-bold text-white transition-colors"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-semibold text-white">{item.quantity}</span>
                    <button 
                      onClick={() => handleQtyUpdate(item.productId, item.quantity + 1)}
                      className="h-8 w-8 rounded-lg bg-white/5 hover:bg-indigo-500 border border-white/10 hover:border-indigo-500 flex items-center justify-center font-bold text-white transition-colors"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="py-5 px-2 font-bold text-emerald-400">${item.price.toFixed(2)}</td>
                <td className="py-5 px-2 text-right">
                  <button 
                    onClick={() => handleRemoveItem(item.productId)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-500/10 hover:bg-red-500 border border-red-500/20 hover:border-red-500 transition-all duration-200"
                  >
                    <i className="fa-solid fa-trash-can"></i> Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Checkout Control */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_350px] gap-8 border-t border-white/5 pt-8">
        {/* Delivery Address Dropdown */}
        <div>
          {addresses.length === 0 ? (
            <div className="flex flex-col gap-2 p-6 rounded-2xl border border-dashed border-yellow-500/20 bg-yellow-500/5 text-yellow-500/90 text-sm">
              <div>
                <i className="fa-solid fa-circle-exclamation mr-1.5 text-base"></i>
                No delivery address saved in address book.
              </div>
              <Link to="/addresses" className="text-indigo-400 hover:underline font-bold self-start mt-2">
                Click here to add an address before checking out
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-2 max-w-md">
              <label className="text-xs text-gray-400 font-semibold">Select Shipping Address</label>
              <select 
                value={selectedAddressId}
                onChange={(e) => setSelectedAddressId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {addresses.map(addr => (
                  <option key={addr.id} value={addr.id}>
                    {addr.street}, {addr.city}, {addr.state}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Pricing Subtotal Panel */}
        <div className="flex flex-col gap-4 text-right">
          <div className="flex justify-between items-center text-gray-400 border-b border-white/5 pb-3">
            <span>Cart Items Total</span>
            <span className="text-xl font-bold text-white">${cart.totalPrice.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between items-center text-sm font-black text-white">
            <span>Estimated Total (USD)</span>
            <span className="text-2xl font-black text-emerald-400">${cart.totalPrice.toFixed(2)}</span>
          </div>

          <div className="flex gap-3 justify-end mt-4">
            <button 
              onClick={handleClearCart}
              className="px-6 py-3 rounded-xl border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-white font-bold text-sm transition-all"
            >
              Clear Cart
            </button>
            <button 
              onClick={handleCheckoutSubmit}
              disabled={addresses.length === 0 || checkoutLoading}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-bold text-sm shadow-xl shadow-indigo-500/20 disabled:bg-gray-800 disabled:text-gray-500 disabled:shadow-none hover:-translate-y-0.5 disabled:translate-y-0 active:translate-y-0 transition-all duration-200"
            >
              {checkoutLoading ? (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
              ) : (
                <>
                  <i className="fa-solid fa-credit-card mr-1"></i> Pay & Checkout
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
