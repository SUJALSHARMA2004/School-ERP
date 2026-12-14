import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Layers,
  PlusCircle,
  Search,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

export const InventoryManagement = () => {
  const [items, setItems] = useState([]);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const [addForm, setAddForm] = useState({
    itemName: '',
    category: 'Science Laboratory Gear',
    unitOfMeasure: 'Box of 12',
    quantityInStock: 25,
    minSafetyThreshold: 10,
    unitPrice: 850,
    vendorName: 'Central Educational Suppliers'
  });

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/operations/inventory/items', {
        params: { category: selectedCategory, search }
      });
      if (res.data.success) {
        setItems(res.data.data);
        setLowStockCount(res.data.lowStockCount || 0);
      }
    } catch (err) {
      console.error('Error fetching inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [selectedCategory, search]);

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/operations/inventory/items', addForm);
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowAddModal(false);
        setAddForm({
          itemName: '',
          category: 'Science Laboratory Gear',
          unitOfMeasure: 'Box of 12',
          quantityInStock: 25,
          minSafetyThreshold: 10,
          unitPrice: 850,
          vendorName: 'Central Educational Suppliers'
        });
        fetchInventory();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding inventory item');
    } finally {
      setSubmitting(false);
    }
  };

  const formatINR = (v) => '₹' + Number(v || 0).toLocaleString('en-IN');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 p-6 rounded-3xl border border-slate-200/90 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-cyan-700 text-xs font-bold uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4 text-cyan-600" />
            <span>Campus Assets & Inventory Store</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Stock Registry, Lab Consumables & Low-Stock Alerts
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Career Convent High School Garhi • Track science laboratory gear, stationery, IT equipment & reorder buffers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="primary" icon={PlusCircle} onClick={() => setShowAddModal(true)} size="sm">
            Add Stock Item
          </Button>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600" />
            <span className="text-sm font-semibold">{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess('')} className="text-xs text-emerald-700 font-bold uppercase">
            Dismiss
          </button>
        </div>
      )}

      {lowStockCount > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-600" />
          <span className="text-xs font-semibold">
            <strong>Low Stock Warning:</strong> {lowStockCount} inventory items have dipped below minimum safety thresholds. Purchase replenishment recommended.
          </span>
        </div>
      )}

      <div className="bg-white/95 border border-slate-200/90 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {[
            'All',
            'Science Laboratory Gear',
            'Stationery & Books',
            'Sports & Athletics',
            'IT & Electronics',
            'Facilities Maintenance'
          ].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search item, code, vendor..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-cyan-600"
          />
        </div>
      </div>

      <div className="bg-white/95 border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 uppercase tracking-wider text-2xs font-bold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Item Code & Name</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">In Stock Quantity</th>
                  <th className="py-3.5 px-4">Safety Threshold</th>
                  <th className="py-3.5 px-4">Unit Price</th>
                  <th className="py-3.5 px-4">Vendor Supplier</th>
                  <th className="py-3.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((it) => {
                  const isLow = Number(it.quantityInStock) <= Number(it.minSafetyThreshold);
                  return (
                    <tr key={it._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-sm">{it.itemName}</div>
                        <div className="font-mono font-bold text-2xs text-cyan-700">{it.itemCode}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">{it.category}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 text-sm">
                        {it.quantityInStock} <span className="text-2xs font-normal text-slate-500">{it.unitOfMeasure}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">Min {it.minSafetyThreshold}</td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">{formatINR(it.unitPrice)}</td>
                      <td className="py-3.5 px-4 text-slate-500 text-2xs">{it.vendorName}</td>
                      <td className="py-3.5 px-4 text-right">
                        {isLow ? <Badge variant="danger" dot>Low Stock</Badge> : <Badge variant="emerald" dot>In Stock</Badge>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Register New Inventory Stock Item" maxWidth="max-w-lg">
        <form onSubmit={handleAddItem} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Item Name *</label>
            <input
              type="text"
              required
              value={addForm.itemName}
              onChange={(e) => setAddForm({ ...addForm, itemName: e.target.value })}
              placeholder="e.g. Digital Vernier Calipers (0.01mm)"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Category *</label>
              <select
                value={addForm.category}
                onChange={(e) => setAddForm({ ...addForm, category: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-600"
              >
                <option value="Science Laboratory Gear">Science Laboratory Gear</option>
                <option value="Stationery & Books">Stationery & Books</option>
                <option value="Sports & Athletics">Sports & Athletics</option>
                <option value="IT & Electronics">IT & Electronics</option>
                <option value="Facilities Maintenance">Facilities Maintenance</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Unit of Measure *</label>
              <input
                type="text"
                required
                value={addForm.unitOfMeasure}
                onChange={(e) => setAddForm({ ...addForm, unitOfMeasure: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-600"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Initial Stock Quantity *</label>
              <input
                type="number"
                required
                value={addForm.quantityInStock}
                onChange={(e) => setAddForm({ ...addForm, quantityInStock: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-600 font-mono font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Safety Threshold Buffer *</label>
              <input
                type="number"
                required
                value={addForm.minSafetyThreshold}
                onChange={(e) => setAddForm({ ...addForm, minSafetyThreshold: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-600 font-mono font-bold"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Vendor / Supplier Company</label>
            <input
              type="text"
              value={addForm.vendorName}
              onChange={(e) => setAddForm({ ...addForm, vendorName: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-600"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting}>
              Add Stock Asset
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default InventoryManagement;
