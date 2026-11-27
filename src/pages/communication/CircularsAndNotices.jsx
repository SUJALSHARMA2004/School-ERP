import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Bell,
  PlusCircle,
  Search,
  Filter,
  CheckCircle,
  Calendar,
  AlertTriangle,
  Send,
  Users,
  ShieldAlert,
  Megaphone,
  Radio
} from 'lucide-react';

export const CircularsAndNotices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAudience, setSelectedAudience] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [search, setSearch] = useState('');

  // Modals & Form
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const [noticeForm, setNoticeForm] = useState({
    title: '',
    content: '',
    targetAudience: 'All',
    priority: 'Normal',
    isEmergency: false
  });

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await api.get('/academics/notices', {
        params: {
          targetAudience: selectedAudience,
          priority: selectedPriority,
          search
        }
      });
      if (res.data.success) {
        setNotices(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching notices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [selectedAudience, selectedPriority, search]);

  const handlePublishNotice = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/academics/notices', noticeForm);
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowCreateModal(false);
        setNoticeForm({
          title: '',
          content: '',
          targetAudience: 'All',
          priority: 'Normal',
          isEmergency: false
        });
        fetchNotices();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error publishing notice');
    } finally {
      setSubmitting(false);
    }
  };

  const getPriorityBadge = (p, isEmerg) => {
    if (isEmerg || p === 'Urgent') {
      return <Badge variant="danger" dot>Urgent Broadcast</Badge>;
    }
    if (p === 'High') {
      return <Badge variant="warning" dot>High Priority</Badge>;
    }
    return <Badge variant="info" dot>Official Notice</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-amber-950/60 via-slate-900 to-indigo-950/50 p-6 rounded-2xl border border-amber-800/40 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Megaphone className="w-4 h-4" />
            <span>Institutional Broadcasts & Circulars</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            School Announcements, Notices & Broadcasts
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Publish official board circulars, holiday announcements, exam guidelines, and parent notifications.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            icon={PlusCircle}
            onClick={() => setShowCreateModal(true)}
            size="sm"
            className="bg-amber-600 hover:bg-amber-500 shadow-md shadow-amber-600/30"
          >
            Publish New Circular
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

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <span className="text-2xs font-semibold uppercase text-slate-400 mr-1">Audience:</span>
          {['all', 'All', 'Teachers', 'Students', 'Parents'].map((aud) => (
            <button
              key={aud}
              onClick={() => setSelectedAudience(aud)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedAudience === aud
                  ? 'bg-amber-600 text-white shadow-sm shadow-amber-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {aud === 'all' ? 'All Groups' : aud}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search circular title, topic..."
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Circulars Feed Grid */}
      {loading ? (
        <div className="p-8 space-y-3">
          <LoadingSkeleton className="h-6 w-1/3" />
          <LoadingSkeleton className="h-20 w-full" />
          <LoadingSkeleton className="h-20 w-full" />
        </div>
      ) : notices.length === 0 ? (
        <div className="bg-slate-900/90 border border-slate-800 p-12 rounded-xl text-center space-y-3">
          <Bell className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-semibold text-white">No Active Circulars</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            There are no broadcast circulars matching your filter. Click 'Publish New Circular' to broadcast a notice.
          </p>
          <Button
            variant="outline"
            size="sm"
            icon={PlusCircle}
            onClick={() => setShowCreateModal(true)}
          >
            Publish Notice
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((n) => (
            <div
              key={n._id}
              className={`p-6 rounded-2xl border transition-colors space-y-3 ${
                n.isEmergency || n.priority === 'Urgent'
                  ? 'bg-rose-950/20 border-rose-800/50'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2.5">
                  {getPriorityBadge(n.priority, n.isEmergency)}
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    Audience: {n.targetAudience}
                  </span>
                </div>
                <div className="flex items-center space-x-1.5 text-2xs text-slate-400">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>{new Date(n.publishDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{n.title}</h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed whitespace-pre-line">
                  {n.content}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-2xs text-slate-400">
                <span>Authorized Institutional Dispatch • Career Convent High School Garhi</span>
                <span className="text-emerald-400 font-semibold flex items-center">
                  <Radio className="w-3 h-3 mr-1 animate-pulse" />
                  Broadcast Live
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL: Publish Circular */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Publish Official School Circular / Notice"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handlePublishNotice} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Notice Title / Topic *
            </label>
            <input
              type="text"
              required
              value={noticeForm.title}
              onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
              placeholder="e.g. MP Board Varshik Pariksha Practical Guidelines"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Target Audience *
              </label>
              <select
                value={noticeForm.targetAudience}
                onChange={(e) => setNoticeForm({ ...noticeForm, targetAudience: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-medium"
              >
                <option value="All">All School (Staff, Students & Parents)</option>
                <option value="Parents">Parents & Guardians</option>
                <option value="Students">Students Only</option>
                <option value="Teachers">Teachers & Faculty Staff</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Priority Level *
              </label>
              <select
                value={noticeForm.priority}
                onChange={(e) => setNoticeForm({ ...noticeForm, priority: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-medium"
              >
                <option value="Normal">Normal Notice</option>
                <option value="High">High Priority</option>
                <option value="Urgent">Urgent Circular</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Circular Content & Instructions *
            </label>
            <textarea
              rows={4}
              required
              value={noticeForm.content}
              onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
              placeholder="Enter comprehensive circular details, reporting dates, dress codes, or instructions..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="isEmergency"
              checked={noticeForm.isEmergency}
              onChange={(e) => setNoticeForm({ ...noticeForm, isEmergency: e.target.checked })}
              className="rounded bg-slate-950 border-slate-700 text-amber-500 focus:ring-0"
            />
            <label htmlFor="isEmergency" className="text-xs text-slate-300 font-medium">
              Mark as Urgent Emergency Alert (Highlights in Red)
            </label>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowCreateModal(false)}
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
              Broadcast Circular
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CircularsAndNotices;

