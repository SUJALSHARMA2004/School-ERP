import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Building,
  Users,
  PlusCircle,
  Search,
  CheckCircle,
  Clock,
  Utensils,
  Bed,
  ShieldCheck,
  Check
} from 'lucide-react';

export const HostelManagement = () => {
  const [activeTab, setActiveTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [occupancy, setOccupancy] = useState({
    totalBeds: 0,
    occupiedBeds: 0,
    vacantBeds: 0,
    occupancyRate: 0
  });
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAllocModal, setShowAllocModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const [allocForm, setAllocForm] = useState({
    studentName: 'Kabir Malhotra',
    admissionNumber: 'ADM-2026-0103',
    bedNumber: 'Bed 2'
  });

  const fetchHostel = async () => {
    try {
      setLoading(true);
      const res = await api.get('/operations/hostel/rooms');
      if (res.data.success) {
        setRooms(res.data.data);
        if (res.data.occupancy) {
          setOccupancy(res.data.occupancy);
        }
      }
    } catch (err) {
      console.error('Error fetching hostel rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHostel();
  }, []);

  const handleAllocateBed = async (e) => {
    e.preventDefault();
    if (!selectedRoom) return;
    try {
      setSubmitting(true);
      const res = await api.post('/operations/hostel/allocate', {
        roomId: selectedRoom._id,
        ...allocForm
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowAllocModal(false);
        fetchHostel();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error allocating bed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-violet-950/70 via-slate-900 to-indigo-950/50 p-6 rounded-2xl border border-violet-800/40 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-violet-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Building className="w-4 h-4" />
            <span>Hostel Residence & Mess Administration</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Hostel Room Allocations, Bed Capacity & Mess Menus
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Senior Boys (Tagore Block) & Girls (Sarojini Block) residential dormitories, warden roll-call records, and nutritious dining plans.
          </p>
        </div>
      </div>

      {/* Action Notification Alert */}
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

      {/* Occupancy KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Bed Capacity</span>
            <Bed className="w-4 h-4 text-violet-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white font-mono">
            {occupancy.totalBeds} Beds
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Across Boys & Girls Blocks</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Occupied Resident Beds</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400 font-mono">
            {occupancy.occupiedBeds} Boarders
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Active In-House Boarding Students</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Available Vacancies</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-400 font-mono">
            {occupancy.vacantBeds} Vacant Beds
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Ready for Term Allocation</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Occupancy Rate</span>
            <ShieldCheck className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {occupancy.occupancyRate}%
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="bg-violet-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, occupancy.occupancyRate)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-800 flex items-center space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('rooms')}
          className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'rooms'
              ? 'border-violet-500 text-violet-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Hostel Blocks & Rooms ({rooms.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('mess')}
          className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'mess'
              ? 'border-violet-500 text-violet-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Utensils className="w-4 h-4" />
          <span>Weekly Mess Nutrition Menu</span>
        </button>
      </div>

      {activeTab === 'rooms' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rooms.map((room) => {
              const isFull = Number(room.occupiedBeds) >= Number(room.totalBeds);
              return (
                <div
                  key={room._id}
                  className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-4 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white text-base font-mono">{room.roomNumber}</span>
                      <p className="text-2xs text-slate-400">{room.blockName}</p>
                    </div>
                    {isFull ? (
                      <Badge variant="danger" dot>Fully Occupied</Badge>
                    ) : (
                      <Badge variant="emerald" dot>{room.totalBeds - room.occupiedBeds} Beds Vacant</Badge>
                    )}
                  </div>

                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-1.5 text-xs text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Room Type:</span>
                      <span className="font-medium text-white">{room.roomType} (AC)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Bed Occupancy:</span>
                      <span className="font-mono font-bold text-emerald-400">{room.occupiedBeds} / {room.totalBeds} Beds</span>
                    </div>
                  </div>

                  {/* Residents List */}
                  <div className="space-y-1.5 text-xs">
                    <span className="text-3xs uppercase font-bold text-slate-500">Boarding Residents</span>
                    {room.residents?.length === 0 ? (
                      <p className="text-2xs text-slate-600 italic">No boarders currently assigned.</p>
                    ) : (
                      room.residents?.map((res, i) => (
                        <div key={i} className="flex justify-between items-center text-2xs p-1.5 rounded-lg bg-slate-950 border border-slate-800">
                          <span className="font-semibold text-white">{res.studentName}</span>
                          <span className="text-slate-400 font-mono">{res.bedNumber}</span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex justify-end">
                    <button
                      disabled={isFull}
                      onClick={() => {
                        setSelectedRoom(room);
                        setShowAllocModal(true);
                      }}
                      className="px-3 py-1 text-xs font-semibold rounded-lg bg-violet-600 text-white hover:bg-violet-500 disabled:opacity-40 disabled:hover:bg-violet-600 shadow-sm transition-all"
                    >
                      Allocate Bed
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mess Menu Tab */}
      {activeTab === 'mess' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-white text-sm">Hostel Dining Hall Weekly Meal Menu</h3>
            <span className="text-2xs text-slate-400 font-medium">Dietary Standard: Nutritionist Approved</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-850/80 uppercase text-2xs font-semibold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3 w-28">Day</th>
                  <th className="p-3">Breakfast (07:00 - 08:00 AM)</th>
                  <th className="p-3">Lunch (12:30 - 02:00 PM)</th>
                  <th className="p-3">Evening Snacks (05:00 PM)</th>
                  <th className="p-3">Dinner (08:00 - 09:30 PM)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {[
                  { day: 'Monday', bf: 'Aloo Paratha, Curd, Boiled Eggs / Banana, Tea/Milk', lunch: 'Rajma Masala, Steamed Rice, Phulka, Boondi Raita, Salad', snacks: 'Veg Cutlets & Masala Chai', dinner: 'Paneer Butter Masala, Dal Tadka, Roti, Gulab Jamun' },
                  { day: 'Tuesday', bf: 'Idli, Medu Vada, Sambar, Coconut Chutney, Tea/Milk', lunch: 'Kadhi Pakora, Jeera Rice, Chapati, Green Salad', snacks: 'Sweet Corn Chaat & Juice', dinner: 'Mix Vegetable, Dal Makhani, Phulka, Seasonal Fruit' },
                  { day: 'Wednesday', bf: 'Poha with Peanuts, Sprouts Salad, Tea/Milk', lunch: 'Chole Bhature / Chawal, Onion Salad, Pickle', snacks: 'Samosa with Mint Chutney', dinner: 'Palak Paneer, Yellow Dal, Phulka, Kheer' },
                  { day: 'Thursday', bf: 'Bread Butter / Omelette, Poha, Fruits, Tea/Milk', lunch: 'Aloo Gobi Matar, Dal Fry, Roti, Plain Rice, Curd', snacks: 'Biscuits & Hot Bournvita', dinner: 'Egg Curry / Shahi Paneer, Pulao, Chapati' },
                  { day: 'Friday', bf: 'Methi Paratha, Pickle, Milk/Tea, Seasonal Fruits', lunch: 'Dal Panchmel, Baingan Bharta, Steamed Rice, Phulka', snacks: 'Veg Sandwich & Lemonade', dinner: 'Special Vegetable Biryani, Mirchi Ka Salan, Raita, Ice Cream' }
                ].map((m, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40">
                    <td className="p-3 font-bold text-white">{m.day}</td>
                    <td className="p-3">{m.bf}</td>
                    <td className="p-3">{m.lunch}</td>
                    <td className="p-3">{m.snacks}</td>
                    <td className="p-3">{m.dinner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: Allocate Bed */}
      <Modal
        isOpen={showAllocModal}
        onClose={() => setShowAllocModal(false)}
        title={`Allocate Bed in ${selectedRoom?.roomNumber} (${selectedRoom?.blockName})`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAllocateBed} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Student Name *
            </label>
            <input
              type="text"
              required
              value={allocForm.studentName}
              onChange={(e) => setAllocForm({ ...allocForm, studentName: e.target.value })}
              placeholder="e.g. Kabir Malhotra"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Admission Number *
            </label>
            <input
              type="text"
              required
              value={allocForm.admissionNumber}
              onChange={(e) => setAllocForm({ ...allocForm, admissionNumber: e.target.value })}
              placeholder="e.g. ADM-2026-0103"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500 font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Bed Slot *
            </label>
            <select
              value={allocForm.bedNumber}
              onChange={(e) => setAllocForm({ ...allocForm, bedNumber: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500 font-medium"
            >
              <option value="Bed 1">Bed 1 (Window Side)</option>
              <option value="Bed 2">Bed 2 (Center Slot)</option>
              <option value="Bed 3">Bed 3 (Door Side)</option>
            </select>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowAllocModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              className="bg-violet-600 hover:bg-violet-500"
            >
              Confirm Bed Allocation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default HostelManagement;

