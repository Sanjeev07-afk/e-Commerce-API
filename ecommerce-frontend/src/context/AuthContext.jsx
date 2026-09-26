import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

// Create custom Axios instance
export const api = axios.create({
  baseURL: '/api/v1',
});

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(sessionStorage.getItem('token') || null);
  const [email, setEmail] = useState(sessionStorage.getItem('email') || null);
  const [role, setRole] = useState(sessionStorage.getItem('role') || null);
  const [cartCount, setCartCount] = useState(0);
  const [toasts, setToasts] = useState([]);

  // Setup request interceptor to attach JWT token
  useEffect(() => {
    const interceptor = api.interceptors.request.use(
      (config) => {
        if (token) {
          config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    return () => {
      api.interceptors.request.eject(interceptor);
    };
  }, [token]);

  // Synchronize cart badge count on auth change
  useEffect(() => {
    if (token) {
      syncCartCount();
    } else {
      setCartCount(0);
    }
  }, [token]);

  // Push notifications toast controller
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const syncCartCount = async () => {
    try {
      const response = await api.get('/cart');
      const count = response.data.cartItems.reduce((acc, item) => acc + item.quantity, 0);
      setCartCount(count);
    } catch (err) {
      console.warn("Failed to sync cart count:", err.message);
    }
  };

  const login = async (emailInput, password) => {
    try {
      const response = await api.post('/auth/login', { email: emailInput, password });
      const { token: jwtToken, email: userEmail, role: userRole } = response.data;
      
      const roleName = typeof userRole === 'object' ? userRole.name : userRole;

      setToken(jwtToken);
      setEmail(userEmail);
      setRole(roleName);

      sessionStorage.setItem('token', jwtToken);
      sessionStorage.setItem('email', userEmail);
      sessionStorage.setItem('role', roleName);

      showToast('Logged in successfully!');
      return true;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Login failed';
      showToast(errMsg, 'error');
      throw new Error(errMsg);
    }
  };

  const register = async (name, emailInput, password) => {
    try {
      await api.post('/auth/register', { name, email: emailInput, password, role: 'USER' });
      showToast('Registration successful! Please log in.');
      return true;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Registration failed';
      showToast(errMsg, 'error');
      throw new Error(errMsg);
    }
  };

  const logout = () => {
    setToken(null);
    setEmail(null);
    setRole(null);
    setCartCount(0);
    sessionStorage.clear();
    showToast('Logged out successfully.');
  };

  return (
    <AuthContext.Provider value={{
      token,
      email,
      role,
      cartCount,
      toasts,
      showToast,
      syncCartCount,
      login,
      register,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
