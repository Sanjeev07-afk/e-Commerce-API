import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../context/AuthContext';

const Addresses = () => {
  const { showToast } = useAuth();
  
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('');
  const [addLoading, setAddLoading] = useState(false);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const response = await api.get('/addresses');
      setAddresses(response.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load addresses', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    try {
      await api.post('/addresses', { street, city, state: stateVal, zipCode, country });
      showToast('Address added successfully!');
      
      // Clear forms
      setStreet('');
      setCity('');
      setStateVal('');
      setZipCode('');
      setCountry('');

      // Reload
      fetchAddresses();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add address', 'error');
    } finally {
      setAddLoading(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/addresses/${id}`);
      showToast('Address deleted successfully');
      setAddresses(prev => prev.filter(addr => addr.id !== id));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete address', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
      {/* List Saved Addresses */}
      <div className="flex flex-col gap-6 bg-white/[0.01] border border-white/5 p-8 rounded-3xl shadow-xl backdrop-blur-md">
        <h2 className="text-2xl font-bold text-white tracking-tight border-b border-white/5 pb-4">Saved Delivery Addresses</h2>
        
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="h-10 w-10 rounded-full border-4 border-white/10 border-t-indigo-500 animate-spin"></div>
          </div>
        ) : addresses.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">No shipping addresses saved. Add one on the right to start ordering!</p>
        ) : (
          <div className="flex flex-col gap-4">
            {addresses.map(addr => (
              <div key={addr.id} className="flex justify-between items-center p-5 rounded-2xl border border-white/5 bg-white/[0.02] hover:border-indigo-500/30 transition-all">
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">{addr.street}</h4>
                  <p className="text-xs text-gray-400">
                    {addr.city}, {addr.state} - {addr.zipCode}, {addr.country}
                  </p>
                </div>
                <button 
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="flex items-center justify-center h-9 w-9 rounded-xl bg-red-500/10 hover:bg-red-500 border border-red-500/20 hover:border-red-500 text-white transition-all"
                  title="Delete address"
                >
                  <i className="fa-solid fa-trash-can text-sm"></i>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add New Address Form */}
      <aside className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] h-fit">
        <h3 className="text-lg font-bold text-white mb-4">Add New Address</h3>
        <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-gray-400 font-semibold">Street AddressLabel</label>
            <input 
              type="text" 
              placeholder="123 Main St"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-gray-400 font-semibold">City</label>
            <input 
              type="text" 
              placeholder="New York"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-gray-400 font-semibold">State / Province</label>
            <input 
              type="text" 
              placeholder="NY"
              value={stateVal}
              onChange={(e) => setStateVal(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-gray-400 font-semibold">Zip / Postal Code</label>
            <input 
              type="text" 
              placeholder="10001"
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-gray-400 font-semibold">Country</label>
            <input 
              type="text" 
              placeholder="United States"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <button 
            type="submit" 
            disabled={addLoading}
            className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/20 disabled:bg-gray-800 disabled:text-gray-500 hover:-translate-y-0.5 disabled:translate-y-0 transition-all mt-2"
          >
            {addLoading ? (
              <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
            ) : 'Save Address'}
          </button>
        </form>
      </aside>
    </div>
  );
};

export default Addresses;
