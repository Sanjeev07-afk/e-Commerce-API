import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { email, role, logout } = useAuth();

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="flex flex-col gap-8 bg-white/[0.01] border border-white/5 p-8 rounded-3xl shadow-xl backdrop-blur-md">
        
        {/* Profile Header */}
        <div className="flex flex-col items-center gap-4 text-center border-b border-white/5 pb-8">
          <div className="h-20 w-20 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <i className="fa-solid fa-user text-4xl"></i>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{email}</h2>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase mt-2 inline-block">
              Role: {role?.replace('ROLE_', '') || 'CUSTOMER'}
            </span>
          </div>
        </div>

        {/* Profile Body Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link 
            to="/orders" 
            className="flex flex-col gap-2 p-6 rounded-2xl border border-white/5 bg-white/[0.02] hover:border-indigo-500/30 hover:bg-white/[0.04] transition-all"
          >
            <div className="text-indigo-400 text-lg"><i className="fa-solid fa-receipt"></i></div>
            <h3 className="text-sm font-bold text-white">Order History</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Browse invoices, download invoices, and track your active orders.
            </p>
          </Link>

          <Link 
            to="/addresses" 
            className="flex flex-col gap-2 p-6 rounded-2xl border border-white/5 bg-white/[0.02] hover:border-indigo-500/30 hover:bg-white/[0.04] transition-all"
          >
            <div className="text-emerald-400 text-lg"><i className="fa-solid fa-location-dot"></i></div>
            <h3 className="text-sm font-bold text-white">Address Book</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Add, update, or remove delivery destination addresses.
            </p>
          </Link>

          <Link 
            to="/wishlist" 
            className="flex flex-col gap-2 p-6 rounded-2xl border border-white/5 bg-white/[0.02] hover:border-indigo-500/30 hover:bg-white/[0.04] transition-all"
          >
            <div className="text-red-400 text-lg"><i className="fa-solid fa-heart"></i></div>
            <h3 className="text-sm font-bold text-white">My Wishlist</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Browse saved products and add them directly to your cart.
            </p>
          </Link>

          <Link 
            to="/cart" 
            className="flex flex-col gap-2 p-6 rounded-2xl border border-white/5 bg-white/[0.02] hover:border-indigo-500/30 hover:bg-white/[0.04] transition-all"
          >
            <div className="text-indigo-400 text-lg"><i className="fa-solid fa-cart-shopping"></i></div>
            <h3 className="text-sm font-bold text-white">Shopping Cart</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              View your active cart items and checkout.
            </p>
          </Link>
        </div>

        {/* Logout button */}
        <button 
          onClick={logout}
          className="w-full py-3.5 rounded-xl border border-red-500/20 bg-red-500/5 hover:bg-red-500 text-white font-bold text-sm hover:shadow-lg hover:shadow-red-500/20 transition-all mt-4"
        >
          <i className="fa-solid fa-power-off mr-2"></i> Log Out Account
        </button>

      </div>
    </div>
  );
};

export default Profile;
