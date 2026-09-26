import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Toast from './components/Toast';

// Views
import Home from './views/Home';
import Catalog from './views/Catalog';
import ProductDetails from './views/ProductDetails';
import Auth from './views/Auth';
import Cart from './views/Cart';
import Wishlist from './views/Wishlist';
import Addresses from './views/Addresses';
import Orders from './views/Orders';
import Admin from './views/Admin';
import Profile from './views/Profile';

import { useAuth } from './context/AuthContext';

// Protected Route Wrapper for Authenticated Users
const PrivateRoute = ({ children }) => {
  const { token } = useAuth();
  return token ? children : <Navigate to="/auth" replace />;
};

// Protected Route Wrapper for Admin Access
const AdminRoute = ({ children }) => {
  const { token, role } = useAuth();
  const isAdmin = role === 'ADMIN' || role === 'ROLE_ADMIN';
  return token && isAdmin ? children : <Navigate to="/" replace />;
};

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Dynamic Toast System */}
      <Toast />

      {/* Global Navbar */}
      <Navbar />

      {/* Main Pages Viewport */}
      <main className="flex-grow container mx-auto px-6 py-8 max-w-7xl">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/auth" element={<Auth />} />

          {/* Customer Authenticated Routes */}
          <Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
          <Route path="/wishlist" element={<PrivateRoute><Wishlist /></PrivateRoute>} />
          <Route path="/addresses" element={<PrivateRoute><Addresses /></PrivateRoute>} />
          <Route path="/orders" element={<PrivateRoute><Orders /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />

          {/* Admin Protected Routes */}
          <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />

          {/* Fallback Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
