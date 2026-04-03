import React, { useEffect, useState } from 'react';
import { tableService, menuItemService, orderService } from '../../services';
import { Table, MenuItem, Order } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Spinner } from '../../components/Spinner';
import { UtensilsCrossed, Plus, Minus, Search, ShoppingCart, Clock } from 'lucide-react';

export const WaiterDashboard: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { error, success } = useToast();

  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [cart, setCart] = useState<{ item: MenuItem; quantity: number }[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [tRes, mRes, oRes] = await Promise.all([
        tableService.getAll(),
        menuItemService.getAll({ available: true }),
        orderService.getActive(),
      ]);
      setTables(tRes.data.data);
      setMenuItems(mRes.data.data);
      setActiveOrders(oRes.data.data);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to sync data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000); // Polling every 15s to update tables and orders
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, []);

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.item.id === item.id);
      if (existing) return prev.map((i) => i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: string, entirely: boolean = false) => {
    setCart((prev) => {
      if (entirely) return prev.filter((i) => i.item.id !== itemId);
      return prev.map((i) => i.item.id === itemId ? { ...i, quantity: i.quantity - 1 } : i).filter((i) => i.quantity > 0);
    });
  };

  const cartTotal = cart.reduce((acc, curr) => acc + curr.item.price * curr.quantity, 0);

  const placeOrder = async () => {
    if (!selectedTable) return error('Please select a table');
    if (cart.length === 0) return error('Order cannot be empty');

    setIsSubmitting(true);
    try {
      await orderService.create({
        tableId: selectedTable.id,
        notes,
        items: cart.map(i => ({ menuItemId: i.item.id, quantity: i.quantity })),
      });
      success(`Order placed for Table ${selectedTable.number}`);
      setCart([]);
      setSelectedTable(null);
      setNotes('');
      fetchData();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredItems = menuItems.filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()) || i.category.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (loading && tables.length === 0) return <Spinner size="lg" className="mt-20" />;

  return (
    <div className="animate-fade-in flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
      {/* Tables & Menu Column */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        
        {/* Table Selector */}
        <div className="card shrink-0">
          <h2 className="section-title mb-4">Select Floor Table</h2>
          <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
            {tables.map(table => (
              <button
                key={table.id}
                onClick={() => table.status === 'AVAILABLE' ? setSelectedTable(table) : error('Table is not available')}
                className={`min-w-[100px] h-24 rounded-2xl border-2 flex flex-col items-center justify-center transition-all ${
                  selectedTable?.id === table.id 
                    ? 'border-brand-500 bg-brand-500/10 scale-[1.02] shadow-[0_0_15px_rgba(249,115,22,0.3)]' 
                    : table.status === 'AVAILABLE' 
                    ? 'border-emerald-500/30 bg-gray-900 hover:border-emerald-500/60'
                    : table.status === 'OCCUPIED'
                    ? 'border-red-500/30 bg-red-950/20 opacity-50 cursor-not-allowed'
                    : 'border-yellow-500/30 bg-yellow-950/20 opacity-50 cursor-not-allowed'
                }`}
              >
                <h3 className="text-xl font-bold text-white">T{table.number}</h3>
                <span className="text-xs text-brand-400 font-medium">{table.capacity} Seats</span>
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items Grid - Scrollable */}
        <div className="card flex-1 flex flex-col overflow-hidden filter-blur relative">
          {!selectedTable && (
            <div className="absolute inset-0 bg-gray-950/60 backdrop-blur-sm z-10 rounded-2xl flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center border border-gray-800 mb-4 animate-pulse">
                <UtensilsCrossed size={28} className="text-gray-500" />
              </div>
              <p className="text-xl font-bold text-white">Select a Table First</p>
              <p className="text-gray-400">Choose an available table above to start taking orders</p>
            </div>
          )}

          <div className="flex justify-between items-center mb-6 shrink-0 relative z-20">
            <h2 className="section-title">Menu</h2>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
              <input 
                type="text" 
                placeholder="Search items..." 
                className="input pl-9 h-10 w-64 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pr-2">
            {filteredItems.map(item => (
              <div 
                key={item.id} 
                onClick={() => addToCart(item)}
                className="card-hover p-4 flex flex-col gap-3 group bg-gray-900"
              >
                {item.imageUrl ? (
                  <div className="h-28 rounded-lg w-full overflow-hidden bg-gray-800">
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </div>
                ) : (
                  <div className="h-28 rounded-lg w-full bg-gray-800 flex items-center justify-center border border-gray-700">
                    <UtensilsCrossed className="text-gray-600" size={32} />
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-white text-sm leading-tight line-clamp-1 group-hover:text-brand-400 transition-colors">{item.name}</h4>
                  <p className="text-xs text-gray-500 mb-1">{item.category.name}</p>
                  <p className="font-bold text-emerald-400">${item.price.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Cart & Active Orders Sidebar */}
      <div className="w-full lg:w-[400px] flex flex-col gap-6">
        
        {/* Active Cart */}
        <div className="card flex-1 flex flex-col border-brand-500/20 bg-gradient-to-b from-gray-900 to-gray-950 overflow-hidden relative">
          <div className="flex justify-between items-center mb-4 shrink-0 border-b border-gray-800 pb-4">
            <h2 className="section-title flex items-center gap-2">
              <ShoppingCart size={20} className="text-brand-500" />
              Current Order
            </h2>
            {selectedTable && (
              <span className="bg-brand-500/20 text-brand-400 px-3 py-1 rounded-full text-sm font-bold border border-brand-500/30">
                Table {selectedTable.number}
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 pr-2">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-50">
                <ShoppingCart size={48} className="text-gray-600 mb-4" />
                <p className="text-gray-400 text-sm">Cart is empty</p>
              </div>
            ) : (
              cart.map(cartItem => (
                <div key={cartItem.item.id} className="flex gap-3 bg-gray-950 p-3 rounded-xl border border-gray-800">
                  <div className="flex-1">
                    <p className="font-bold text-white text-sm">{cartItem.item.name}</p>
                    <p className="font-semibold text-emerald-400 text-sm mt-1">${(cartItem.item.price * cartItem.quantity).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2 bg-gray-900 rounded-lg p-1 border border-gray-800">
                    <button onClick={() => removeFromCart(cartItem.item.id)} className="w-7 h-7 flex items-center justify-center bg-gray-800 hover:bg-red-500/20 hover:text-red-400 rounded-md transition text-gray-300">
                      <Minus size={14} />
                    </button>
                    <span className="font-bold text-white w-4 text-center text-sm">{cartItem.quantity}</span>
                    <button onClick={() => addToCart(cartItem.item)} className="w-7 h-7 flex items-center justify-center bg-gray-800 hover:bg-brand-500/20 hover:text-brand-400 rounded-md transition text-gray-300">
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="shrink-0 mt-4 border-t border-gray-800 pt-4 bg-gray-900 rounded-t-2xl z-20">
            <input 
              type="text" 
              placeholder="Add order notes (allergies, rare, etc) ..." 
              className="input mb-4 text-sm bg-gray-950 border-gray-800"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={cart.length === 0}
            />
            <div className="flex justify-between items-end mb-4 px-1 text-white">
              <span className="text-gray-400 font-medium tracking-wide">TOTAL DUE</span>
              <span className="text-3xl font-bold tracking-tight">${cartTotal.toFixed(2)}</span>
            </div>
            <button 
              onClick={placeOrder}
              disabled={cart.length === 0 || !selectedTable || isSubmitting}
              className="btn-primary w-full py-4 text-lg justify-center uppercase tracking-widest relative overflow-hidden group"
            >
              <span className="relative z-10 flex items-center gap-2">
                {isSubmitting ? <Spinner size="sm" /> : 'Send to Kitchen'}
              </span>
            </button>
          </div>
        </div>

        {/* Live Active Orders Tracker */}
        <div className="card h-64 flex flex-col border-gray-800">
          <h2 className="section-title mb-4 flex items-center gap-2 text-sm text-gray-400 uppercase tracking-widest shrink-0">
            <Clock size={16} /> Live Order Tracker
          </h2>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {activeOrders.length === 0 ? (
              <p className="text-gray-600 text-sm text-center py-4">No active orders</p>
            ) : (
              activeOrders.map(order => (
                <div key={order.id} className="p-3 bg-gray-950 rounded-xl border border-gray-800 flex justify-between items-center text-sm">
                  <div>
                    <span className="font-bold text-white block">Table {order.table.number}</span>
                    <span className="text-gray-500 text-xs mt-0.5 block">{order.orderItems.length} items</span>
                  </div>
                  <span className={`badge-${order.status.toLowerCase()} px-3 py-1`}>{order.status}</span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
