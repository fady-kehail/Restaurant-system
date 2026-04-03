import React, { useEffect, useState } from 'react';
import { userService } from '../../services';
import { User, UserRole } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Spinner } from '../../components/Spinner';
import { Plus, Edit2, Trash2, Mail, Lock, UserCircle, ChefHat, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { error, success } = useToast();
  const { user: currentUser } = useAuth();

  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'WAITER' as UserRole });
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      const { data } = await userService.getAll();
      setUsers(data.data);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to fetch staff list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      error('Name and email are required');
      return;
    }
    if (!editingId && !formData.password) {
      error('Password is required for new accounts');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingId) {
        const payload: any = { name: formData.name, email: formData.email, role: formData.role };
        if (formData.password) payload.password = formData.password;
        await userService.update(editingId, payload);
        success('Staff member updated');
      } else {
        await userService.create(formData);
        success('Staff member created');
      }

      setFormData({ name: '', email: '', password: '', role: 'WAITER' });
      setEditingId(null);
      fetchUsers();
    } catch (err: any) {
      error(err.response?.data?.message || 'Action failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingId(user.id);
    setFormData({ name: user.name, email: user.email, password: '', role: user.role });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (id === currentUser?.id) {
      error('You cannot delete your own account');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this staff member?')) return;
    try {
      await userService.delete(id);
      success('Staff member deleted');
      fetchUsers();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const getRoleIcon = (role: string) => {
    if (role === 'ADMIN') return <Settings size={18} className="text-brand-400" />;
    if (role === 'WAITER') return <UserCircle size={18} className="text-blue-400" />;
    return <ChefHat size={18} className="text-emerald-400" />;
  };

  if (loading) return <Spinner size="lg" className="mt-20" />;

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h1 className="page-title">Staff Management</h1>
        <p className="text-gray-400">Manage employee accounts and role access</p>
      </div>

      <div className="card">
        <h2 className="section-title mb-6">{editingId ? 'Edit Staff Account' : 'Register New Staff'}</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div className="lg:col-span-1">
            <label className="label">Full Name *</label>
            <input
              type="text"
              className="input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. John Doe"
            />
          </div>
          <div className="lg:col-span-1">
            <label className="label">Email Address *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
              <input
                type="email"
                className="input pl-10"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john@resto.com"
              />
            </div>
          </div>
          <div className="lg:col-span-1">
            <label className="label">{editingId ? 'New Password (Optional)' : 'Password *'}</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
              <input
                type="password"
                className="input pl-10"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>
          </div>
          <div className="lg:col-span-1">
            <label className="label">System Role *</label>
            <select
              className="input text-white appearance-none"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
            >
              <option value="WAITER">Waiter</option>
              <option value="KITCHEN">Kitchen Staff</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </div>
          <div className="lg:col-span-1 flex gap-2 w-full">
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center">
              {isSubmitting ? <Spinner size="sm" /> : editingId ? 'Save' : <><Plus size={18} /> Add</>}
            </button>
            {editingId && (
              <button 
                type="button" 
                onClick={() => { setEditingId(null); setFormData({ name: '', email: '', password: '', role: 'WAITER' }); }}
                className="btn-secondary w-full justify-center"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined Date</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="font-medium text-white flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center font-bold text-xs uppercase text-brand-400">
                    {u.name.substring(0, 2)}
                  </div>
                  {u.name}
                  {u.id === currentUser?.id && <span className="text-xs bg-gray-800 px-2 py-0.5 rounded text-gray-400">You</span>}
                </td>
                <td className="text-gray-400">{u.email}</td>
                <td>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border ${
                    u.role === 'ADMIN' ? 'bg-orange-500/10 text-brand-400 border-orange-500/20' : 
                    u.role === 'WAITER' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 
                    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  }`}>
                    {getRoleIcon(u.role)}
                    {u.role}
                  </span>
                </td>
                <td className="text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleEdit(u)} className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-lg transition border border-blue-500/20">
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => handleDelete(u.id)} 
                      disabled={u.id === currentUser?.id}
                      className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition border border-red-500/20 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
