import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import {
  Building,
  Users,
  CheckCircle,
  Clock,
  Utensils,
  Bed,
  ShieldCheck
} from 'lucide-react';

export const HostelManagement = () => {
  const [activeTab, setActiveTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [occupancy, setOccupancy] = useState({ totalBeds: 0, occupiedBeds: 0, vacantBeds: 0, occupancyRate: 0 });
  const [loading, setLoading] = useState(true);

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
        if (res.data.occupancy) setOccupancy(res.data.occupancy);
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 p-6 rounded-3xl border border-slate-200/90 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-violet-700 text-xs font-bold uppercase tracking-wider mb-1">
            <Building className="w-4 h-4 text-violet-600" />
            <span>Hostel Residence & Mess Administration</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Hostel Room Allocations, Bed Capacity & Mess Menus
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Career Convent High School Garhi • Residential dormitories, warden roll-call & nutritious weekly dining plans.
          </p>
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

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Bed Capacity</span>
            <Bed className="w-4 h-4 text-violet-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 font-mono">{occupancy.totalBeds} Beds</div>
          <span className="text-2xs text-slate-500 mt-1 block">Boys & Girls Blocks</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Occupied Resident Beds</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-700 font-mono">{occupancy.occupiedBeds} Boarders</div>
          <span className="text-2xs text-slate-500 mt-1 block">Active Boarding Students</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Available Vacancies</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-amber-600 font-mono">{occupancy.vacantBeds} Vacant Beds</div>
          <span className="text-2xs text-slate-500 mt-1 block">Ready for Term Allocation</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Occupancy Rate</span>
            <ShieldCheck className="w-4 h-4 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">{occupancy.occupancyRate}%</div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div className="bg-violet-600 h-1.5 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, occupancy.occupancyRate)}%` }} />
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 flex items-center space-x-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('rooms')}
          className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'rooms' ? 'border-violet-600 text-violet-700' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Hostel Blocks & Rooms ({rooms.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('mess')}
          className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'mess' ? 'border-violet-600 text-violet-700' : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Utensils className="w-4 h-4" />
          <span>Weekly Mess Nutrition Menu</span>
        </button>
      </div>

      {activeTab === 'rooms' && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room) => {
            const isFull = Number(room.occupiedBeds) >= Number(room.totalBeds);
            return (
              <div key={room._id} className="bg-white/95 border border-slate-200/90 p-5 rounded-3xl shadow-sm space-y-4 hover:border-violet-300 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-black text-slate-900 text-base font-mono">{room.roomNumber}</span>
                    <p className="text-2xs text-slate-500 font-medium">{room.blockName}</p>
                  </div>
                  {isFull ? <Badge variant="danger" dot>Fully Occupied</Badge> : <Badge variant="emerald" dot>{room.totalBeds - room.occupiedBeds} Beds Vacant</Badge>}
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Room Type:</span>
                    <span className="font-bold text-slate-900">{room.roomType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bed Occupancy:</span>
                    <span className="font-mono font-bold text-emerald-700">{room.occupiedBeds} / {room.totalBeds} Beds</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <span className="text-3xs uppercase font-bold text-slate-400">Boarding Residents</span>
                  {room.residents?.length === 0 ? (
                    <p className="text-2xs text-slate-400 italic">No boarders currently assigned.</p>
                  ) : (
                    room.residents?.map((res, i) => (
                      <div key={i} className="flex justify-between items-center text-2xs p-2 rounded-xl bg-slate-50 border border-slate-200/80">
                        <span className="font-bold text-slate-900">{res.studentName}</span>
                        <span className="text-slate-500 font-mono">{res.bedNumber}</span>
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    disabled={isFull}
                    onClick={() => {
                      setSelectedRoom(room);
                      setShowAllocModal(true);
                    }}
                    className="px-3 py-1.5 text-xs font-bold rounded-xl bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-40 shadow-sm transition-all"
                  >
                    Allocate Bed
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'mess' && (
        <div className="bg-white/95 border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Hostel Dining Hall Weekly Meal Menu</h3>
            <span className="text-2xs text-slate-500 font-semibold">Dietary Standard: Nutritionist Approved</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 uppercase text-2xs font-bold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="p-3 w-28">Day</th>
                  <th className="p-3">Breakfast (07:00 - 08:00 AM)</th>
                  <th className="p-3">Lunch (12:30 - 02:00 PM)</th>
                  <th className="p-3">Evening Snacks (05:00 PM)</th>
                  <th className="p-3">Dinner (08:00 - 09:30 PM)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { day: 'Monday', bf: 'Aloo Paratha, Curd, Banana, Tea/Milk', lunch: 'Rajma Masala, Steamed Rice, Roti, Boondi Raita, Salad', snacks: 'Veg Cutlets & Masala Chai', dinner: 'Paneer Butter Masala, Dal Tadka, Roti, Gulab Jamun' },
                  { day: 'Tuesday', bf: 'Idli, Medu Vada, Sambar, Chutney, Tea/Milk', lunch: 'Kadhi Pakora, Jeera Rice, Chapati, Green Salad', snacks: 'Sweet Corn Chaat & Juice', dinner: 'Mix Vegetable, Dal Makhani, Roti, Seasonal Fruit' },
                  { day: 'Wednesday', bf: 'Poha with Peanuts, Sprouts Salad, Tea/Milk', lunch: 'Chole Bhature / Chawal, Onion Salad, Pickle', snacks: 'Samosa with Mint Chutney', dinner: 'Palak Paneer, Yellow Dal, Roti, Kheer' },
                  { day: 'Thursday', bf: 'Bread Butter, Poha, Fruits, Tea/Milk', lunch: 'Aloo Gobi Matar, Dal Fry, Roti, Plain Rice, Curd', snacks: 'Biscuits & Hot Milk', dinner: 'Shahi Paneer, Pulao, Chapati' },
                  { day: 'Friday', bf: 'Methi Paratha, Pickle, Milk/Tea, Fruits', lunch: 'Dal Panchmel, Baingan Bharta, Rice, Roti', snacks: 'Veg Sandwich & Lemonade', dinner: 'Special Vegetable Pulao, Raita, Ice Cream' }
                ].map((m, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80">
                    <td className="p-3 font-bold text-slate-900">{m.day}</td>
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

      <Modal
        isOpen={showAllocModal}
        onClose={() => setShowAllocModal(false)}
        title={`Allocate Bed in ${selectedRoom?.roomNumber} (${selectedRoom?.blockName})`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAllocateBed} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Student Name *</label>
            <input
              type="text"
              required
              value={allocForm.studentName}
              onChange={(e) => setAllocForm({ ...allocForm, studentName: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-violet-600"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Admission Number *</label>
            <input
              type="text"
              required
              value={allocForm.admissionNumber}
              onChange={(e) => setAllocForm({ ...allocForm, admissionNumber: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-violet-600 font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Bed Slot *</label>
            <select
              value={allocForm.bedNumber}
              onChange={(e) => setAllocForm({ ...allocForm, bedNumber: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-violet-600 font-medium"
            >
              <option value="Bed 1">Bed 1 (Window Side)</option>
              <option value="Bed 2">Bed 2 (Center Slot)</option>
              <option value="Bed 3">Bed 3 (Door Side)</option>
            </select>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowAllocModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting}>
              Confirm Bed Allocation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default HostelManagement;
