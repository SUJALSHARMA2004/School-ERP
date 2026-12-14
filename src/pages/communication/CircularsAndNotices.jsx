import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Bell,
  PlusCircle,
  Search,
  CheckCircle,
  Calendar,
  Megaphone,
  Radio
} from 'lucide-react';

export const CircularsAndNotices = () => {
  const { user } = useAuth();
  const canPublish = !['student', 'parent'].includes(user?.role);

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAudience, setSelectedAudience] = useState('all');
  const [search, setSearch] = useState('');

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
          priority: 'all',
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
  }, [selectedAudience, search]);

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 p-6 rounded-3xl border border-slate-200/90 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-amber-700 text-xs font-bold uppercase tracking-wider mb-1">
            <Megaphone className="w-4 h-4 text-amber-600" />
            <span>Institutional Broadcasts & Circulars</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            School Announcements, Notices & Broadcasts
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Career Convent High School Garhi • Official MP Board circulars, holiday announcements, exam schedules & parent notices.
          </p>
        </div>

        {canPublish && (
          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              icon={PlusCircle}
              onClick={() => setShowCreateModal(true)}
              size="sm"
              className="shadow-sm font-bold text-xs"
            >
              Publish New Circular
            </Button>
          </div>
        )}
      </div>

      {/* Success Notification Alert */}
      {actionSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600" />
            <span className="text-sm font-semibold">{actionSuccess}</span>
          </div>
          <button
            onClick={() => setActionSuccess('')}
            className="text-xs text-emerald-700 hover:underline font-bold uppercase"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white/95 border border-slate-200/90 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <span className="text-2xs font-bold uppercase text-slate-500 mr-1">Audience:</span>
          {['all', 'All', 'Teachers', 'Students', 'Parents'].map((aud) => (
            <button
              key={aud}
              onClick={() => setSelectedAudience(aud)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedAudience === aud
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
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
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-600"
          />
        </div>
      </div>

      {/* Circulars Feed Grid */}
      {loading ? (
        <div className="p-8 space-y-3 bg-white rounded-3xl border border-slate-200">
          <LoadingSkeleton className="h-6 w-1/3" />
          <LoadingSkeleton className="h-20 w-full" />
          <LoadingSkeleton className="h-20 w-full" />
        </div>
      ) : notices.length === 0 ? (
        <div className="bg-white/95 border border-slate-200/90 p-12 rounded-3xl text-center space-y-3 shadow-sm">
          <Bell className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No Active Circulars</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are no broadcast circulars matching your filter.
          </p>
          {canPublish && (
            <Button variant="secondary" size="sm" icon={PlusCircle} onClick={() => setShowCreateModal(true)}>
              Publish Notice
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((n) => (
            <div
              key={n._id}
              className={`p-6 rounded-3xl border shadow-sm transition-colors space-y-3 ${
                n.isEmergency || n.priority === 'Urgent'
                  ? 'bg-rose-50/70 border-rose-200'
                  : 'bg-white/95 border-slate-200/90 hover:border-brand-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2.5">
                  {getPriorityBadge(n.priority, n.isEmergency)}
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    Audience: {n.targetAudience}
                  </span>
                </div>
                <div className="flex items-center space-x-1.5 text-2xs text-slate-500 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{new Date(n.publishDate || n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">{n.title}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed whitespace-pre-line">
                  {n.content}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-2xs text-slate-500">
                <span className="font-semibold">Authorized Institutional Dispatch • Career Convent High School Garhi</span>
                <span className="text-emerald-600 font-bold flex items-center">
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
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Notice Title / Topic *
            </label>
            <input
              type="text"
              required
              value={noticeForm.title}
              onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
              placeholder="e.g. MP Board Varshik Pariksha Practical Guidelines"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Target Audience *
              </label>
              <select
                value={noticeForm.targetAudience}
                onChange={(e) => setNoticeForm({ ...noticeForm, targetAudience: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600 font-medium"
              >
                <option value="All">All School (Staff, Students & Parents)</option>
                <option value="Parents">Parents & Guardians</option>
                <option value="Students">Students Only</option>
                <option value="Teachers">Teachers & Faculty Staff</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Priority Level *
              </label>
              <select
                value={noticeForm.priority}
                onChange={(e) => setNoticeForm({ ...noticeForm, priority: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600 font-medium"
              >
                <option value="Normal">Normal Notice</option>
                <option value="High">High Priority</option>
                <option value="Urgent">Urgent Circular</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Circular Content & Instructions *
            </label>
            <textarea
              rows={4}
              required
              value={noticeForm.content}
              onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
              placeholder="Enter comprehensive circular details, reporting dates, dress codes, or instructions..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600"
            />
          </div>

          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="isEmergency"
              checked={noticeForm.isEmergency}
              onChange={(e) => setNoticeForm({ ...noticeForm, isEmergency: e.target.checked })}
              className="rounded border-slate-300 text-rose-600 focus:ring-0"
            />
            <label htmlFor="isEmergency" className="text-xs text-slate-700 font-semibold">
              Mark as Urgent Emergency Alert (Highlights in Red)
            </label>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting}>
              Broadcast Circular
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CircularsAndNotices;
