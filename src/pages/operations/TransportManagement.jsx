import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Bus,
  PlusCircle,
  MapPin,
  ShieldCheck,
  CheckCircle,
  Users,
  Radio,
  Navigation
} from 'lucide-react';

export const TransportManagement = () => {
  const { user } = useAuth();
  const canCreateRoute = !['parent', 'student', 'bus_driver'].includes(user?.role);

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
      { stopName: 'Garhi Main Square', morningPickupTime: '07:15', afternoonDropTime: '02:30', feePerMonth: 1200 },
      { stopName: 'Bus Stand Chauraha', morningPickupTime: '07:35', afternoonDropTime: '02:50', feePerMonth: 1000 }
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
            { stopName: 'Garhi Main Square', morningPickupTime: '07:15', afternoonDropTime: '02:30', feePerMonth: 1200 },
            { stopName: 'Bus Stand Chauraha', morningPickupTime: '07:35', afternoonDropTime: '02:50', feePerMonth: 1000 }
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 p-6 rounded-3xl border border-slate-200/90 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-amber-700 text-xs font-bold uppercase tracking-wider mb-1">
            <Bus className="w-4 h-4 text-amber-600" />
            <span>Campus Fleet & Transport</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            School Bus Routes, Fleet & Student Manifest
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Career Convent High School Garhi • Driver verification, stop-wise schedule, fee mapping & student safety logs.
          </p>
        </div>

        {canCreateRoute && (
          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              icon={PlusCircle}
              onClick={() => setShowAddModal(true)}
              size="sm"
              className="shadow-sm font-bold text-xs"
            >
              Register Bus Route
            </Button>
          </div>
        )}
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

      {/* Fleet KPI Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Bus Routes</span>
            <Navigation className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">{routes.length} Active Routes</div>
          <span className="text-2xs text-slate-500 mt-1 block font-medium">Garhi & Nearby Villages</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Allocated Students</span>
            <Users className="w-4 h-4 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-brand-700">
            {routes.reduce((acc, r) => acc + (r.allocatedStudentsCount || 0), 0)} Commuters
          </div>
          <span className="text-2xs text-slate-500 mt-1 block font-medium">Morning & Afternoon Drops</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">GPS Telemetry Status</span>
            <Radio className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-600">100% Online</div>
          <span className="text-2xs text-slate-500 mt-1 block font-medium">Speed Limit: &lt;45 km/h Enforced</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Safety & Fitness</span>
            <ShieldCheck className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-purple-700">Certified</div>
          <span className="text-2xs text-slate-500 mt-1 block font-medium">RTO Commercial Permits Valid</span>
        </div>
      </div>

      {/* Routes List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-8 space-y-3 bg-white rounded-3xl border border-slate-200">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-24 w-full" />
          </div>
        ) : (
          routes.map((route) => (
            <div key={route._id} className="bg-white/95 border border-slate-200/90 p-6 rounded-3xl shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-base font-bold text-slate-900">{route.routeName}</h3>
                    <Badge variant="emerald" dot>Live Tracking</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Vehicle: <strong className="text-slate-800">{route.vehicleNumber}</strong> • {route.vehicleModel || 'School Starbus'} • Capacity: {route.seatingCapacity} Seats
                  </p>
                </div>

                <div className="flex items-center space-x-4 text-xs">
                  <div className="bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                    <span className="text-3xs text-slate-400 block uppercase font-bold">Driver Details</span>
                    <span className="font-bold text-slate-900">{route.driverName}</span>
                    <span className="text-2xs text-slate-500 block font-mono">{route.driverPhone}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-2xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-amber-600" />
                  Scheduled Route Stops & Timings
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {route.stops?.map((stop, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2 text-xs">
                      <div className="flex items-start justify-between">
                        <span className="font-bold text-slate-900 text-xs">{stop.stopName}</span>
                        <span className="font-mono text-2xs text-emerald-700 font-bold">₹{stop.feePerMonth}/mo</span>
                      </div>
                      <div className="flex justify-between text-2xs text-slate-500 pt-1.5 border-t border-slate-200">
                        <span>Pickup: <strong className="text-slate-800">{stop.morningPickupTime} AM</strong></span>
                        <span>Drop: <strong className="text-slate-800">{stop.afternoonDropTime} PM</strong></span>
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
            <label className="text-xs font-bold text-slate-700 block mb-1">Route Name & Areas *</label>
            <input
              type="text"
              required
              value={newRouteForm.routeName}
              onChange={(e) => setNewRouteForm({ ...newRouteForm, routeName: e.target.value })}
              placeholder="e.g. Route 5 - Garhi & Bamhori"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Vehicle Registration # *</label>
              <input
                type="text"
                required
                value={newRouteForm.vehicleNumber}
                onChange={(e) => setNewRouteForm({ ...newRouteForm, vehicleNumber: e.target.value })}
                placeholder="e.g. MP-16-P-1234"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Seating Capacity *</label>
              <input
                type="number"
                required
                value={newRouteForm.seatingCapacity}
                onChange={(e) => setNewRouteForm({ ...newRouteForm, seatingCapacity: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600 font-mono font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Driver Name *</label>
              <input
                type="text"
                required
                value={newRouteForm.driverName}
                onChange={(e) => setNewRouteForm({ ...newRouteForm, driverName: e.target.value })}
                placeholder="e.g. Jagdish Patel"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Driver Mobile Phone *</label>
              <input
                type="tel"
                required
                value={newRouteForm.driverPhone}
                onChange={(e) => setNewRouteForm({ ...newRouteForm, driverPhone: e.target.value })}
                placeholder="+91 98111 22334"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting}>
              Register Fleet Route
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TransportManagement;
