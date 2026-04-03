import React, { useEffect, useState } from 'react';
import { orderService } from '../../services';
import { Order, OrderItemStatus } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Spinner } from '../../components/Spinner';
import { ChefHat, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export const KitchenDashboard: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { error, success } = useToast();

  const fetchOrders = async () => {
    try {
      const { data } = await orderService.getActive();
      setOrders(data.data);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to fetch kitchen orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000); // 5s polling
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, []);

  const updateItemStatus = async (orderId: string, itemId: string, status: OrderItemStatus) => {
    try {
      await orderService.updateItemStatus(orderId, itemId, status);
      success('Item status updated');
      fetchOrders();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to update item');
    }
  };

  const completeOrder = async (orderId: string) => {
    try {
      await orderService.updateStatus(orderId, 'READY');
      success('Order marked as ready!');
      fetchOrders();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to complete order');
    }
  };

  if (loading && orders.length === 0) return <Spinner size="lg" className="mt-20" />;

  return (
    <div className="animate-fade-in space-y-6 max-w-[1600px] mx-auto">
      <div className="flex justify-between items-center bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
            <ChefHat size={32} className="text-emerald-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Kitchen Display System (KDS)</h1>
            <p className="text-emerald-400 font-medium tracking-wide text-sm mt-1 uppercase">
              {orders.length} Active Tickets
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-gray-500 text-sm font-medium bg-gray-950 px-4 py-2 rounded-lg border border-gray-800">
          <span className="relative flex h-3 w-3 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          Live Polling Active
        </div>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-6 custom-scrollbar items-start">
        {orders.length === 0 ? (
          <div className="w-full h-64 flex flex-col items-center justify-center border-2 border-dashed border-gray-800 rounded-2xl">
            <CheckCircle size={48} className="text-gray-600 mb-4" />
            <h3 className="text-xl font-bold text-gray-500">All caught up!</h3>
            <p className="text-gray-600">No active orders pending for the kitchen.</p>
          </div>
        ) : (
          orders.map((order) => {
            const timeSince = Math.floor((new Date().getTime() - new Date(order.createdAt).getTime()) / 60000);
            const isLate = timeSince > 15;

            return (
              <div 
                key={order.id} 
                className={`card min-w-[380px] w-[380px] shrink-0 border-2 shadow-xl flex flex-col ${
                  isLate ? 'border-red-500/50 bg-red-950/10' : 'border-gray-800 hover:border-gray-700'
                }`}
              >
                {/* Order Header */}
                <div className="flex justify-between items-start mb-4 pb-4 border-b border-gray-800">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-2xl font-bold text-white">Table {order.table.number}</h3>
                      <span className={`badge-${order.status.toLowerCase()}`}>{order.status}</span>
                    </div>
                    <p className="text-sm text-gray-400 uppercase tracking-wider font-semibold">Waiter: {order.waiter.name}</p>
                  </div>
                  <div className={`flex items-center gap-1.5 font-mono text-lg font-bold ${isLate ? 'text-red-400' : 'text-gray-400'}`}>
                    <Clock size={18} />
                    {timeSince}m
                  </div>
                </div>

                {/* Notes */}
                {order.notes && (
                  <div className="bg-yellow-500/10 text-yellow-500 p-3 rounded-xl border border-yellow-500/20 text-sm mb-4 flex gap-2 font-medium">
                    <AlertCircle size={18} className="shrink-0 mt-0.5" />
                    <p>{order.notes}</p>
                  </div>
                )}

                {/* Items */}
                <div className="flex-1 overflow-y-auto mb-4 custom-scrollbar space-y-2 pr-1">
                  {order.orderItems.map((item) => (
                    <div 
                      key={item.id} 
                      className={`p-3 rounded-xl border transition-colors flex items-center justify-between group ${
                        item.status === 'READY' 
                          ? 'bg-emerald-500/5 border-emerald-500/20 opacity-50 block' 
                          : item.status === 'PREPARING'
                          ? 'bg-blue-500/10 border-blue-500/30'
                          : 'bg-gray-950 border-gray-800'
                      }`}
                    >
                      <div className="flex gap-3 items-center w-[60%]">
                        <span className="w-8 h-8 rounded-lg bg-gray-900 border border-gray-800 flex items-center justify-center font-bold text-white shrink-0">
                          {item.quantity}x
                        </span>
                        <div className="truncate">
                          <p className={`font-bold text-sm truncate ${item.status === 'READY' ? 'line-through text-gray-500' : 'text-white'}`}>
                            {item.menuItem.name}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-1 shrink-0">
                        {item.status === 'PENDING' && (
                          <button 
                            onClick={() => updateItemStatus(order.id, item.id, 'PREPARING')}
                            className="bg-blue-500/20 text-blue-400 hover:bg-blue-500 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors w-20 text-center uppercase tracking-wider"
                          >
                            Cook
                          </button>
                        )}
                        {item.status === 'PREPARING' && (
                          <button 
                            onClick={() => updateItemStatus(order.id, item.id, 'READY')}
                            className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/80 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors w-20 text-center uppercase tracking-wider shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                          >
                            Ready
                          </button>
                        )}
                        {item.status === 'READY' && (
                          <span className="w-20 text-center text-xs font-bold text-emerald-600 uppercase tracking-wider py-1.5">
                            Done
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Action Footer */}
                <div className="shrink-0 pt-4 border-t border-gray-800 mt-auto">
                  <button 
                    onClick={() => completeOrder(order.id)}
                    disabled={!order.orderItems.every(i => i.status === 'READY')}
                    className="w-full py-4 rounded-xl text-center font-bold uppercase tracking-widest transition-all duration-300 relative overflow-hidden group disabled:opacity-50 disabled:bg-gray-900 disabled:text-gray-600 border border-transparent disabled:border-gray-800 bg-emerald-500 text-white hover:bg-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      <CheckCircle size={20} /> Collect Order
                    </span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
