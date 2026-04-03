import React, { useEffect, useState } from 'react';
import { dashboardService } from '../../services';
import { useToast } from '../../context/ToastContext';
import { DashboardStats, RevenueDay } from '../../types';
import { Spinner } from '../../components/Spinner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import { DollarSign, ShoppingBag, UtensilsCrossed, Settings } from 'lucide-react';

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#f43f5e', '#8b5cf6'];

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [revenueDays, setRevenueDays] = useState<RevenueDay[]>([]);
  const [loading, setLoading] = useState(true);
  const { error } = useToast();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, revenueRes] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getRevenue()
        ]);
        setStats(statsRes.data.data);
        setRevenueDays(revenueRes.data.data.reverse()); // Put earliest day first
      } catch (err: any) {
        error(err.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [error]);

  if (loading || !stats) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="text-gray-400">Overview of today's performance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card border-brand-500/30 bg-gradient-to-br from-brand-950/20 to-gray-900">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-400">Today's Revenue</p>
              <h3 className="text-3xl font-bold text-white mt-2">${stats.todayRevenue.toFixed(2)}</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center text-brand-500">
              <DollarSign size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card border-blue-500/30 bg-gradient-to-br from-blue-950/20 to-gray-900">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-400">Total Orders Today</p>
              <h3 className="text-3xl font-bold text-white mt-2">{stats.totalOrdersToday}</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-500">
              <ShoppingBag size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card border-emerald-500/30 bg-gradient-to-br from-emerald-950/20 to-gray-900">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-400">Top Selling Item</p>
              <h3 className="text-lg font-bold text-white mt-2 leading-tight">
                {stats.topItems.length > 0 ? stats.topItems[0].name : 'N/A'}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-500">
              <UtensilsCrossed size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card border-purple-500/30 bg-gradient-to-br from-purple-950/20 to-gray-900">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-400">Active Tables</p>
              <h3 className="text-3xl font-bold text-white mt-2">
                {stats.tableStats.find(t => t.status === 'OCCUPIED')?._count._all || 0}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-500">
              <Settings size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="section-title mb-6">Revenue (Last 7 Days)</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueDays} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)' }} itemStyle={{ color: '#fff' }} />
                <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={4} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6, stroke: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h2 className="section-title mb-6">Top 5 Selling Items (All Time)</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.topItems} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                <XAxis type="number" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" stroke="#9ca3af" fontSize={12} width={120} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderRadius: '12px', border: 'none' }} cursor={{ fill: '#374151' }} />
                <Bar dataKey="quantity" fill="#3b82f6" radius={[0, 4, 4, 0]}>
                  {stats.topItems.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card lg:col-span-2">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <h2 className="section-title mb-6">Orders by Status (Today)</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.ordersByStatus}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="transparent"
                    >
                      {stats.ordersByStatus.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.name === 'COMPLETED' ? '#10b981' : entry.name === 'CANCELLED' ? '#ef4444' : entry.name === 'READY' ? '#3b82f6' : entry.name === 'IN_PROGRESS' ? '#f97316' : '#8b5cf6'}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderRadius: '12px', border: 'none' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="flex-1">
              <h2 className="section-title mb-6">Recent Orders</h2>
              <div className="space-y-4">
                {stats.recentOrders.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No recent orders</p>
                ) : (
                  stats.recentOrders.slice(0, 5).map(order => (
                    <div key={order.id} className="bg-gray-800 rounded-xl p-4 flex justify-between items-center hover:bg-gray-700 transition">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-white">Table {order.table.number}</span>
                          <span className={`badge-${order.status.toLowerCase()}`}>{order.status}</span>
                        </div>
                        <p className="text-sm text-gray-400 mt-1">Waiter: {order.waiter.name}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-brand-400">${order.totalPrice.toFixed(2)}</span>
                        <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
