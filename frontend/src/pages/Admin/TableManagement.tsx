import React, { useEffect, useState } from 'react';
import { tableService } from '../../services';
import { Table } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Spinner } from '../../components/Spinner';
import { Plus, Trash2, Edit2 } from 'lucide-react';

export const TableManagement: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { error, success } = useToast();

  const [formData, setFormData] = useState({ number: '', capacity: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchTables = async () => {
    try {
      const { data } = await tableService.getAll();
      setTables(data.data);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to fetch tables');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
    // eslint-disable-next-line
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.number || !formData.capacity) {
      error('Please fill all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        number: parseInt(formData.number, 10),
        capacity: parseInt(formData.capacity, 10),
      };

      if (editingId) {
        await tableService.update(editingId, payload);
        success('Table updated');
      } else {
        await tableService.create(payload);
        success('Table created');
      }

      setFormData({ number: '', capacity: '' });
      setEditingId(null);
      fetchTables();
    } catch (err: any) {
      error(err.response?.data?.message || 'Action failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (table: Table) => {
    setEditingId(table.id);
    setFormData({ number: table.number.toString(), capacity: table.capacity.toString() });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string, status: string) => {
    if (status !== 'AVAILABLE') {
      error('Cannot delete a table while it is occupied or reserved');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this table?')) return;
    try {
      await tableService.delete(id);
      success('Table deleted');
      fetchTables();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to delete table');
    }
  };

  if (loading) return <Spinner size="lg" className="mt-20" />;

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h1 className="page-title">Table Management</h1>
        <p className="text-gray-400">Configure floor layout capacity and tables</p>
      </div>

      <div className="card">
        <h2 className="section-title mb-6">{editingId ? 'Edit Table' : 'Add New Table'}</h2>
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="label">Table Number *</label>
            <input
              type="number"
              min="1"
              className="input"
              value={formData.number}
              onChange={(e) => setFormData({ ...formData, number: e.target.value })}
              placeholder="e.g. 1"
            />
          </div>
          <div className="flex-1">
            <label className="label">Seating Capacity *</label>
            <input
              type="number"
              min="1"
              className="input"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              placeholder="e.g. 4"
            />
          </div>
          <div className="flex flex-1 gap-2">
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center">
              {isSubmitting ? <Spinner size="sm" /> : editingId ? 'Update' : <><Plus size={18} /> Add Table</>}
            </button>
            {editingId && (
              <button 
                type="button" 
                onClick={() => { setEditingId(null); setFormData({ number: '', capacity: '' }); }}
                className="btn-secondary w-full justify-center"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {tables.map(table => (
          <div key={table.id} className="card relative group hover:border-brand-500/50 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-2xl font-bold text-white">#{table.number}</h3>
              <span className={`status-${table.status.toLowerCase()}`}>
                {table.status}
              </span>
            </div>
            
            <p className="text-gray-400 mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center font-bold text-white">
                {table.capacity}
              </span>
              Seats
            </p>

            <div className="flex justify-between gap-2 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => handleEdit(table)}
                className="btn-secondary py-1.5 px-3 flex-1 text-sm justify-center"
              >
                <Edit2 size={14} /> Edit
              </button>
              <button 
                onClick={() => handleDelete(table.id, table.status)}
                className="btn-danger py-1.5 px-3 whitespace-nowrap"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
