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
  Filter,
  AlertTriangle,
  CheckCircle,
  Package,
  TrendingDown,
  Warehouse
} from 'lucide-react';

export const InventoryManagement = () => {
  const [items, setItems] = useState([]);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modals & form state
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
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-cyan-950/70 via-slate-900 to-indigo-950/50 p-6 rounded-2xl border border-cyan-800/40 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            <span>Campus Assets & Inventory Store</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Stock Registry, Lab Consumables & Low-Stock Alerts
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Track science laboratory gear, stationery, IT computers, sports supplies, and automated reorder safety buffers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            icon={PlusCircle}
            onClick={() => setShowAddModal(true)}
            size="sm"
            className="bg-cyan-600 hover:bg-cyan-500 shadow-md shadow-cyan-600/30"
          >
            Add Stock Item
          </Button>
        </div>
      </div>

      {/* Success Notification Alert */}
      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-between animate-fade-in">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{actionSuccess}</span>
          </div>
          <button
            onClick={() => setActionSuccess('')}
            className="text-xs text-emerald-400/80 hover:text-emerald-300 font-semibold uppercase"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Low Stock Warning Alert if any */}
      {lowStockCount > 0 && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">
              <strong>Low Stock Warning:</strong> {lowStockCount} inventory items have dipped below minimum safety thresholds. Purchase replenishment recommended.
            </span>
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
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
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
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
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-10 w-full" />
            <LoadingSkeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-850/80 uppercase tracking-wider text-2xs font-semibold text-slate-400 border-b border-slate-800">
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
              <tbody className="divide-y divide-slate-800/80">
                {items.map((it) => {
                  const isLow = Number(it.quantityInStock) <= Number(it.minSafetyThreshold);
                  return (
                    <tr key={it._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white text-sm">{it.itemName}</div>
                        <div className="font-mono text-2xs text-cyan-400">{it.itemCode}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">{it.category}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-white text-sm">
                        {it.quantityInStock} <span className="text-2xs font-normal text-slate-400">{it.unitOfMeasure}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-400">
                        Min {it.minSafetyThreshold}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-200">
                        {formatINR(it.unitPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 text-2xs">
                        {it.vendorName}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {isLow ? (
                          <Badge variant="danger" dot>Low Stock</Badge>
                        ) : (
                          <Badge variant="emerald" dot>In Stock</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL: Add Stock Asset */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Register New Inventory Stock Item"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleAddItem} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Item Name *
            </label>
            <input
              type="text"
              required
              value={addForm.itemName}
              onChange={(e) => setAddForm({ ...addForm, itemName: e.target.value })}
              placeholder="e.g. Digital Vernier Calipers (0.01mm)"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Category *
              </label>
              <select
                value={addForm.category}
                onChange={(e) => setAddForm({ ...addForm, category: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="Science Laboratory Gear">Science Laboratory Gear</option>
                <option value="Stationery & Books">Stationery & Books</option>
                <option value="Sports & Athletics">Sports & Athletics</option>
                <option value="IT & Electronics">IT & Electronics</option>
                <option value="Facilities Maintenance">Facilities Maintenance</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Unit of Measure *
              </label>
              <input
                type="text"
                required
                value={addForm.unitOfMeasure}
                onChange={(e) => setAddForm({ ...addForm, unitOfMeasure: e.target.value })}
                placeholder="e.g. Piece or Box of 12"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Initial Stock Quantity *
              </label>
              <input
                type="number"
                required
                value={addForm.quantityInStock}
                onChange={(e) => setAddForm({ ...addForm, quantityInStock: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Safety Threshold Buffer *
              </label>
              <input
                type="number"
                required
                value={addForm.minSafetyThreshold}
                onChange={(e) => setAddForm({ ...addForm, minSafetyThreshold: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono font-bold"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Vendor / Supplier Company
            </label>
            <input
              type="text"
              value={addForm.vendorName}
              onChange={(e) => setAddForm({ ...addForm, vendorName: e.target.value })}
              placeholder="e.g. Apex Precision Instruments Ltd."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              className="bg-cyan-600 hover:bg-cyan-500"
            >
              Add Stock Asset
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default InventoryManagement;

