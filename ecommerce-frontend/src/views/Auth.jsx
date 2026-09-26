import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Auth = () => {
  const navigate = useNavigate();
  const { login, register, showToast } = useAuth();
  const [isRegister, setIsRegister] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isRegister) {
        await register(name, email, password);
        // Toggle back to login on success
        setIsRegister(false);
        setName('');
        setPassword('');
      } else {
        await login(email, password);
        navigate('/catalog');
      }
    } catch (err) {
      // Toast already shown inside context functions
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh] py-8">
      <div className="w-full max-w-md p-8 rounded-3xl border border-white/5 bg-white/[0.02] shadow-2xl backdrop-blur-md">
        
        {/* Toggle Title */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-black tracking-tight text-white">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            {isRegister 
              ? 'Join Stellar E-Store and start shopping today' 
              : 'Log in to access your cart, addresses, and orders'
            }
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isRegister && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Full Name</label>
              <input 
                type="text" 
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-gray-400 font-semibold">Email Address</label>
            <input 
              type="email" 
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-gray-400 font-semibold">Password</label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-bold text-sm shadow-xl shadow-indigo-500/20 disabled:bg-gray-800 disabled:text-gray-500 hover:-translate-y-0.5 disabled:translate-y-0 active:translate-y-0 transition-all duration-200 mt-2"
          >
            {loading ? (
              <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
            ) : (
              isRegister ? 'Sign Up' : 'Log In'
            )}
          </button>
        </form>

        {/* Tab switch control */}
        <div className="text-center mt-6 text-xs text-gray-400">
          {isRegister ? (
            <span>Already have an account? <button onClick={() => setIsRegister(false)} className="text-indigo-400 font-bold hover:underline">Login Here</button></span>
          ) : (
            <span>Don't have an account? <button onClick={() => setIsRegister(true)} className="text-indigo-400 font-bold hover:underline">Register Here</button></span>
          )}
        </div>

      </div>
    </div>
  );
};

export default Auth;
