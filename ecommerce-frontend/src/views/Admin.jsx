import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../context/AuthContext';

const Admin = () => {
  const { showToast } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [categories, setCategories] = useState([]);

  // Category Form state
  const [newCatName, setNewCatName] = useState('');
  const [catLoading, setCatLoading] = useState(false);

  // Product Form state
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodQty, setProdQty] = useState('');
  const [prodCatId, setProdCatId] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [prodLoading, setProdLoading] = useState(false);

  // Order Status Update state
  const [orderId, setOrderId] = useState('');
  const [orderStatus, setOrderStatus] = useState('CONFIRMED');
  const [orderLoading, setOrderLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data || []);
    } catch (err) {
      console.error("Failed to load categories:", err.message);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setCatLoading(true);
    try {
      await api.post('/categories', { name: newCatName });
      showToast('Category created successfully!');
      setNewCatName('');
      fetchCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create category', 'error');
    } finally {
      setCatLoading(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!prodCatId) {
      showToast('Please select a category', 'error');
      return;
    }
    
    setProdLoading(true);
    try {
      // 1. Create Product details
      const response = await api.post('/products', {
        name: prodName,
        description: prodDesc,
        price: parseFloat(prodPrice),
        quantity: parseInt(prodQty),
        categoryId: parseInt(prodCatId)
      });

      const savedProduct = response.data;
      showToast('Product generated successfully!');

      // 2. Upload Image if a file is selected
      if (selectedFile) {
        showToast('Uploading product image...');
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        await api.post(`/products/${savedProduct.id}/images`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        showToast('Image uploaded successfully!');
      }

      // Reset Form fields
      setProdName('');
      setProdDesc('');
      setProdPrice('');
      setProdQty('');
      setProdCatId('');
      setSelectedFile(null);
      
      // Reset input element
      const fileInput = document.getElementById('prod-file-input');
      if (fileInput) fileInput.value = '';

    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate product', 'error');
    } finally {
      setProdLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (e) => {
    e.preventDefault();
    setOrderLoading(true);
    try {
      await api.put(`/orders/${orderId}/status?status=${orderStatus}`);
      showToast(`Order #${orderId} status updated successfully to ${orderStatus}`);
      setOrderId('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update order status', 'error');
    } finally {
      setOrderLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 bg-white/[0.01] border border-white/5 p-8 rounded-3xl shadow-xl backdrop-blur-md">
      <h2 className="text-2xl font-bold text-white tracking-tight border-b border-white/5 pb-4">Admin Dashboard</h2>

      {/* Navigation Tab Header */}
      <div className="flex gap-6 border-b border-white/5 pb-1">
        <button 
          onClick={() => setActiveTab('products')}
          className={`pb-3 text-sm font-semibold transition-all relative ${
            activeTab === 'products' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'
          }`}
        >
          Add Product
        </button>
        <button 
          onClick={() => setActiveTab('categories')}
          className={`pb-3 text-sm font-semibold transition-all relative ${
            activeTab === 'categories' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'
          }`}
        >
          Manage Categories
        </button>
        <button 
          onClick={() => setActiveTab('orders')}
          className={`pb-3 text-sm font-semibold transition-all relative ${
            activeTab === 'orders' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'
          }`}
        >
          Update Order Status
        </button>
      </div>

      {/* Tab Contents */}
      
      {/* 1. Create Product View */}
      {activeTab === 'products' && (
        <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Product Name</label>
              <input 
                type="text" 
                placeholder="Wireless Bluetooth Headset"
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Product Description</label>
              <textarea 
                placeholder="High fidelity sound, active noise cancelling technology..."
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white h-32 focus:outline-none focus:border-indigo-500 transition-colors"
              ></textarea>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Product Image Upload</label>
              <input 
                id="prod-file-input"
                type="file"
                accept="image/*"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Price (₹)</label>
              <input 
                type="number" 
                step="0.01"
                placeholder="149.99"
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Available Stock Quantity</label>
              <input 
                type="number" 
                placeholder="25"
                value={prodQty}
                onChange={(e) => setProdQty(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Category Selection</label>
              <select 
                value={prodCatId}
                onChange={(e) => setProdCatId(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="">-- Choose Category --</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <button 
              type="submit" 
              disabled={prodLoading}
              className="w-full py-3.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/20 disabled:bg-gray-800 disabled:text-gray-500 hover:-translate-y-0.5 disabled:translate-y-0 transition-all mt-4"
            >
              {prodLoading ? (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
              ) : 'Save & Publish Product'}
            </button>
          </div>
        </form>
      )}

      {/* 2. Manage Categories View */}
      {activeTab === 'categories' && (
        <div className="max-w-md">
          <form onSubmit={handleCreateCategory} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">New Category Name</label>
              <input 
                type="text" 
                placeholder="Electronics"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
            <button 
              type="submit" 
              disabled={catLoading}
              className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/20 disabled:bg-gray-800 disabled:text-gray-500 hover:-translate-y-0.5 disabled:translate-y-0 transition-all"
            >
              {catLoading ? (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
              ) : 'Create Category'}
            </button>
          </form>
        </div>
      )}

      {/* 3. Update Order Status View */}
      {activeTab === 'orders' && (
        <div className="max-w-md">
          <form onSubmit={handleUpdateOrderStatus} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Order ID</label>
              <input 
                type="number" 
                placeholder="12"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">New Order Status</label>
              <select 
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-white/[0.02] border border-white/10 text-white focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="CONFIRMED">CONFIRMED (Payment Processed)</option>
                <option value="SHIPPED">SHIPPED (In Transit)</option>
                <option value="DELIVERED">DELIVERED (Fulfilled)</option>
                <option value="CANCELLED">CANCELLED (Voided)</option>
              </select>
            </div>

            <button 
              type="submit" 
              disabled={orderLoading}
              className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/20 disabled:bg-gray-800 disabled:text-gray-500 hover:-translate-y-0.5 disabled:translate-y-0 transition-all"
            >
              {orderLoading ? (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
              ) : 'Update Status'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

export default Admin;
