import React, { useEffect, useState } from 'react';
import { menuItemService, categoryService } from '../../services';
import { MenuItem, Category } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Spinner } from '../../components/Spinner';
import { Plus, Edit2, Trash2, CheckCircle, XCircle, UtensilsCrossed } from 'lucide-react';

export const MenuManagement: React.FC = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { error, success } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    categoryId: '',
    imageUrl: '',
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchData = React.useCallback(async () => {
    try {
      const [itemsRes, catRes] = await Promise.all([
        menuItemService.getAll(),
        categoryService.getAll(),
      ]);
      setItems(itemsRes.data.data);
      setCategories(catRes.data.data);
      if (catRes.data.data.length > 0 && !formData.categoryId) {
        setFormData(prev => ({ ...prev, categoryId: catRes.data.data[0].id }));
      }
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to fetch menu data');
    } finally {
      setLoading(false);
    }
  }, [formData.categoryId, error]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.categoryId) {
      error('Please fill all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        price: parseFloat(formData.price),
        categoryId: formData.categoryId,
        imageUrl: formData.imageUrl,
        available: true,
      };

      if (editingId) {
        const currentItem = items.find(i => i.id === editingId);
        const updatePayload = {
          ...payload,
          available: currentItem?.available ?? true,
        };
        await menuItemService.update(editingId, updatePayload);
        success('Menu item updated');
      } else {
        await menuItemService.create(payload);
        success('Menu item created');
      }

      setFormData({ name: '', price: '', categoryId: categories[0]?.id || '', imageUrl: '' });
      setEditingId(null);
      fetchData();
    } catch (err: any) {
      error(err.response?.data?.message || 'Action failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item: MenuItem) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      price: item.price.toString(),
      categoryId: item.categoryId,
      imageUrl: item.imageUrl,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await menuItemService.delete(id);
      success('Menu item deleted');
      fetchData();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const toggleStatus = async (id: string) => {
    try {
      await menuItemService.toggleAvailability(id);
      success('Status updated');
      fetchData();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) return <Spinner size="lg" className="mt-20" />;

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h1 className="page-title">Menu Management</h1>
        <p className="text-gray-400">Add, edit, or remove items from your menu</p>
      </div>

      <div className="card">
        <h2 className="section-title mb-6">{editingId ? 'Edit Item' : 'Add New Item'}</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div className="lg:col-span-1">
            <label className="label">Item Name *</label>
            <input
              type="text"
              className="input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Classic Burger"
            />
          </div>
          <div className="lg:col-span-1">
            <label className="label">Price ($) *</label>
            <input
              type="number"
              step="0.01"
              className="input"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              placeholder="12.99"
            />
          </div>
          <div className="lg:col-span-1">
            <label className="label">Category *</label>
            <select
              className="input text-white appearance-none"
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-1">
            <label className="label">Image URL</label>
            <input
              type="url"
              className="input"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              placeholder="https://..."
            />
          </div>
          <div className="lg:col-span-1 flex gap-2 w-full">
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center">
              {isSubmitting ? <Spinner size="sm" /> : editingId ? 'Update' : <><Plus size={18} /> Add</>}
            </button>
            {editingId && (
              <button 
                type="button" 
                onClick={() => { setEditingId(null); setFormData({name: '', price: '', categoryId: categories[0]?.id || '', imageUrl: ''}); }}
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
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td className="w-16">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-12 h-12 rounded-lg object-cover border border-gray-800" />
                  ) : (
                    <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center border border-gray-700">
                      <UtensilsCrossed size={16} className="text-gray-500" />
                    </div>
                  )}
                </td>
                <td className="font-medium text-white">{item.name}</td>
                <td>
                  <span className="px-2.5 py-1 bg-gray-800 text-gray-300 rounded-lg text-xs font-semibold border border-gray-700">
                    {item.category?.name || 'Uncategorized'}
                  </span>
                </td>
                <td className="font-bold text-brand-400">${item.price.toFixed(2)}</td>
                <td>
                  <button 
                    onClick={() => toggleStatus(item.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all w-28 justify-center ${
                      item.available 
                        ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20' 
                        : 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20'
                    }`}
                  >
                    {item.available ? <CheckCircle size={14} /> : <XCircle size={14} />}
                    {item.available ? 'Available' : 'Sold Out'}
                  </button>
                </td>
                <td>
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleEdit(item)} className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-lg transition border border-blue-500/20">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition border border-red-500/20">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-500">
                  No menu items found. Add one above!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
