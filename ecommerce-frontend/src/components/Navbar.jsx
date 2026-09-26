import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { token, role, cartCount, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
      isActive 
        ? 'bg-white/10 text-white shadow-inner' 
        : 'text-gray-400 hover:text-white hover:bg-white/5'
    }`;

const isAdmin = role === 'ADMIN' || role === 'ROLE_ADMIN';

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-8 py-4 border-b border-white/5 bg-[#0a0b10]/80 backdrop-blur-xl shadow-lg">
      <Link to="/" className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-indigo-500 to-emerald-400 bg-clip-text text-transparent hover:scale-102 transition-transform">
        <i className="fa-solid fa-gem text-indigo-500"></i> Stellar E-Store
      </Link>

      <div className="flex items-center gap-4">
        <NavLink to="/catalog" className={navLinkClass}>
          <i className="fa-solid fa-store"></i> Catalog
        </NavLink>

        {token && (
          <>
            <NavLink to="/cart" className={navLinkClass}>
              <div className="relative">
                <i className="fa-solid fa-cart-shopping"></i>
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-3 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="ml-1">Cart</span>
            </NavLink>

            <NavLink to="/wishlist" className={navLinkClass}>
              <i className="fa-solid fa-heart"></i> Wishlist
            </NavLink>

            <NavLink to="/addresses" className={navLinkClass}>
              <i className="fa-solid fa-location-dot"></i> Addresses
            </NavLink>

            <NavLink to="/orders" className={navLinkClass}>
              <i className="fa-solid fa-receipt"></i> Orders
            </NavLink>

            <NavLink to="/profile" className={navLinkClass}>
              <i className="fa-solid fa-user"></i> Profile
            </NavLink>

            {isAdmin && (
              <NavLink 
                to="/admin" 
                className={({ isActive }) => 
                  `flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm border transition-all duration-200 ${
                    isActive 
                      ? 'border-yellow-500 text-yellow-500 bg-yellow-500/10' 
                      : 'border-yellow-500/30 text-yellow-500/70 hover:text-yellow-500 hover:bg-yellow-500/5'
                  }`
                }
              >
                <i className="fa-solid fa-lock"></i> Admin
              </NavLink>
            )}
          </>
        )}

        <div className="ml-2 border-l border-white/10 pl-4">
          {token ? (
            <button 
              onClick={handleLogoutClick} 
              className="flex items-center gap-2 px-4 py-2 border border-white/10 rounded-lg text-sm font-semibold text-gray-300 hover:text-white hover:bg-white/5 transition-all"
            >
              <i className="fa-solid fa-power-off text-red-400"></i> Logout
            </button>
          ) : (
            <Link 
              to="/auth" 
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-semibold text-sm shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 hover:-translate-y-0.5 transition-all"
            >
              <i className="fa-solid fa-right-to-bracket"></i> Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
