import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../context/AuthContext';

const Orders = () => {
  const { showToast } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderHistory();
  }, []);

  const fetchOrderHistory = async () => {
    setLoading(true);
    try {
      const response = await api.get('/orders');
      
      // Sort descending by ID
      const sorted = (response.data || []).sort((a, b) => b.id - a.id);
      setOrders(sorted);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load order history', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStatusClasses = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'DELIVERED':
        return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
      case 'CANCELLED':
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      default:
        return 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="h-10 w-10 rounded-full border-4 border-white/10 border-t-indigo-500 animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 bg-white/[0.01] border border-white/5 p-8 rounded-3xl shadow-xl backdrop-blur-md">
      <h2 className="text-2xl font-bold text-white tracking-tight border-b border-white/5 pb-4">Order History</h2>

      {orders.length === 0 ? (
        <p className="text-sm text-gray-500 py-12 text-center">You haven't placed any orders yet.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {orders.map(order => (
            <div key={order.id} className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] border-l-4 border-l-indigo-500 flex flex-col gap-4">
              
              {/* Order Header */}
              <div className="flex justify-between items-start border-b border-white/5 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white mb-1">Order #{order.id}</h3>
                  <small className="text-gray-500 font-semibold">
                    {new Date(order.createdAt).toLocaleString()}
                  </small>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase ${getStatusClasses(order.orderStatus)}`}>
                  {order.orderStatus}
                </span>
              </div>

              {/* Shipping Metadata */}
              <div className="text-xs">
                <strong className="text-white block mb-1">Shipping Destination:</strong>
                <span className="text-gray-400">{order.shippingAddress}</span>
              </div>

              {/* Items List */}
              <div className="flex flex-col gap-2 mt-2">
                <strong className="text-xs text-white block mb-1">Ordered Items:</strong>
                {order.orderItems.map(item => (
                  <div key={item.id} className="flex justify-between text-xs text-gray-400 font-medium">
                    <span>{item.productName} <strong className="text-indigo-400">x{item.quantity}</strong></span>
                    <span>${item.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Total Summary */}
              <div className="border-t border-white/5 pt-4 flex justify-between items-center mt-2">
                <span className="text-xs text-gray-400 font-bold">Total Bill</span>
                <span className="text-lg font-black text-emerald-400">${order.totalPrice.toFixed(2)}</span>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
