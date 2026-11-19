import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Bus,
  PlusCircle,
  Search,
  MapPin,
  Phone,
  ShieldCheck,
  CheckCircle,
  Users,
  Clock,
  Radio,
  Navigation
} from 'lucide-react';

export const TransportManagement = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const [newRouteForm, setNewRouteForm] = useState({
    routeName: '',
    vehicleNumber: '',
    seatingCapacity: 42,
    driverName: '',
    driverPhone: '',
    stops: [
      { stopName: 'Metro Station Gate 1', morningPickupTime: '07:15', afternoonDropTime: '02:30', feePerMonth: 2200 },
      { stopName: 'Central Market Cross', morningPickupTime: '07:35', afternoonDropTime: '02:50', feePerMonth: 2000 }
    ]
  });

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/operations/transport/routes');
      if (res.data.success) {
        setRoutes(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching routes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const handleCreateRoute = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/operations/transport/routes', newRouteForm);
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowAddModal(false);
        setNewRouteForm({
          routeName: '',
          vehicleNumber: '',
          seatingCapacity: 42,
          driverName: '',
          driverPhone: '',
          stops: [
            { stopName: 'Metro Station Gate 1', morningPickupTime: '07:15', afternoonDropTime: '02:30', feePerMonth: 2200 },
            { stopName: 'Central Market Cross', morningPickupTime: '07:35', afternoonDropTime: '02:50', feePerMonth: 2000 }
          ]
        });
        fetchRoutes();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating bus route');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-amber-950/60 via-slate-900 to-yellow-950/40 p-6 rounded-2xl border border-amber-800/40 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Bus className="w-4 h-4" />
            <span>Campus Fleet & Transport</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            School Bus Routes, Fleet & Student Manifest
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Real-time GPS tracking, driver verification, stop-wise schedule & fee mapping, and student safety boarding logs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            icon={PlusCircle}
            onClick={() => setShowAddModal(true)}
            size="sm"
            className="bg-amber-600 hover:bg-amber-500 shadow-md shadow-amber-600/30"
          >
            Register Bus Route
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

      {/* Fleet KPI Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Bus Routes</span>
            <Navigation className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {routes.length} Active Routes
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">City & NCR Coverage</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Allocated Students</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-blue-400">
            {routes.reduce((acc, r) => acc + (r.allocatedStudentsCount || 0), 0)} Commuters
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Daily Morning & Evening Drops</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">GPS Telemetry Status</span>
            <Radio className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400">
            100% Online
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Speed Limit: &lt;45 km/h Enforced</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Safety & Fitness</span>
            <ShieldCheck className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-purple-400">
            Certified
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">RTO Commercial Permits Valid</span>
        </div>
      </div>

      {/* Routes List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-24 w-full" />
            <LoadingSkeleton className="h-24 w-full" />
          </div>
        ) : (
          routes.map((route) => (
            <div
              key={route._id}
              className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-sm space-y-5"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-base font-bold text-white">{route.routeName}</h3>
                    <Badge variant="emerald" dot>Live Tracking</Badge>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Vehicle: <strong className="text-slate-200">{route.vehicleNumber}</strong> • {route.vehicleModel || 'School Starbus'} • Capacity: {route.seatingCapacity} Seats
                  </p>
                </div>

                <div className="flex items-center space-x-4 text-xs">
                  <div>
                    <span className="text-2xs text-slate-500 block uppercase">Driver Details</span>
                    <span className="font-semibold text-white">{route.driverName}</span>
                    <span className="text-2xs text-slate-400 block">{route.driverPhone}</span>
                  </div>
                </div>
              </div>

              {/* Stops Timeline */}
              <div>
                <h4 className="text-2xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-amber-400" />
                  Scheduled Route Stops & Timings
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {route.stops?.map((stop, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between">
                        <span className="font-semibold text-white text-xs">{stop.stopName}</span>
                        <span className="font-mono text-2xs text-emerald-400 font-bold">₹{stop.feePerMonth}/mo</span>
                      </div>
                      <div className="flex justify-between text-2xs text-slate-400 pt-1 border-t border-slate-850">
                        <span>Pickup: <strong className="text-slate-200">{stop.morningPickupTime} AM</strong></span>
                        <span>Drop: <strong className="text-slate-200">{stop.afternoonDropTime} PM</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL: Register New Route */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Register New Bus Fleet Route"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreateRoute} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Route Name & Areas *
            </label>
            <input
              type="text"
              required
              value={newRouteForm.routeName}
              onChange={(e) => setNewRouteForm({ ...newRouteForm, routeName: e.target.value })}
              placeholder="e.g. Route 8 - Dwarka & Janakpuri"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Vehicle Registration # *
              </label>
              <input
                type="text"
                required
                value={newRouteForm.vehicleNumber}
                onChange={(e) => setNewRouteForm({ ...newRouteForm, vehicleNumber: e.target.value })}
                placeholder="e.g. DL-01-AB-1234"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Seating Capacity *
              </label>
              <input
                type="number"
                required
                value={newRouteForm.seatingCapacity}
                onChange={(e) => setNewRouteForm({ ...newRouteForm, seatingCapacity: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Driver Name *
              </label>
              <input
                type="text"
                required
                value={newRouteForm.driverName}
                onChange={(e) => setNewRouteForm({ ...newRouteForm, driverName: e.target.value })}
                placeholder="e.g. Jagdish Chandra"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Driver Mobile Phone *
              </label>
              <input
                type="tel"
                required
                value={newRouteForm.driverPhone}
                onChange={(e) => setNewRouteForm({ ...newRouteForm, driverPhone: e.target.value })}
                placeholder="+91 98111 22334"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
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
              className="bg-amber-600 hover:bg-amber-500"
            >
              Register Fleet Route
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TransportManagement;

