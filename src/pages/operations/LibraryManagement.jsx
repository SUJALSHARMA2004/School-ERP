import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Library,
  BookOpen,
  PlusCircle,
  Search,
  Filter,
  CheckCircle,
  Clock,
  RotateCcw,
  QrCode,
  Users,
  AlertCircle
} from 'lucide-react';

export const LibraryManagement = () => {
  const [activeTab, setActiveTab] = useState('catalog');
  const [books, setBooks] = useState([]);
  const [activeBorrows, setActiveBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modals
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const [issueForm, setIssueForm] = useState({
    borrowerName: 'Aarav Sharma',
    admissionOrEmployeeNumber: 'ADM-2026-001',
    days: 14
  });

  const fetchLibrary = async () => {
    try {
      setLoading(true);
      const res = await api.get('/operations/library/books', {
        params: { category: selectedCategory, search }
      });
      if (res.data.success) {
        setBooks(res.data.data);
        setActiveBorrows(res.data.activeBorrows || []);
      }
    } catch (err) {
      console.error('Error fetching library:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLibrary();
  }, [selectedCategory, search]);

  const handleIssueBook = async (e) => {
    e.preventDefault();
    if (!selectedBook) return;
    try {
      setSubmitting(true);
      const res = await api.post('/operations/library/issue', {
        bookId: selectedBook._id,
        ...issueForm
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowIssueModal(false);
        fetchLibrary();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error issuing book');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturnBook = async (borrowId) => {
    try {
      const res = await api.post('/operations/library/return', { borrowId });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        fetchLibrary();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error returning book');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-teal-950/70 via-slate-900 to-indigo-950/50 p-6 rounded-2xl border border-teal-800/40 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-teal-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Library className="w-4 h-4" />
            <span>Library Circulation & ISBN Catalog</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Library Catalog, Barcode Issues & Overdue Fines
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            ISBN tracking, rack locations, student/faculty lending history, automated 14-day due date counters, and fine calculations.
          </p>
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

      {/* Tabs */}
      <div className="border-b border-slate-800 flex items-center space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'catalog'
              ? 'border-teal-500 text-teal-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Book Titles Catalog ({books.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('borrows')}
          className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'borrows'
              ? 'border-teal-500 text-teal-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Active Book Circulation ({activeBorrows.length})</span>
        </button>
      </div>

      {activeTab === 'catalog' && (
        <div className="space-y-4">
          {/* Filters & Search */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
              {['All', 'Science & Physics', 'Mathematics', 'Chemistry', 'History & Social Science', 'English Literature'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-teal-600 text-white shadow-sm shadow-teal-500/20'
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
                placeholder="Search title, author, barcode..."
                className="w-full bg-slate-950 border border-slate-700/80 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          {/* Books Table */}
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
                      <th className="py-3.5 px-4">Book Title & Author</th>
                      <th className="py-3.5 px-4">Category & ISBN</th>
                      <th className="py-3.5 px-4">Shelf Location</th>
                      <th className="py-3.5 px-4">Total Copies</th>
                      <th className="py-3.5 px-4">Available</th>
                      <th className="py-3.5 px-4 text-right">Circulation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {books.map((b) => (
                      <tr key={b._id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-white text-sm">{b.title}</div>
                          <div className="text-2xs text-slate-400">By {b.author}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-slate-200">{b.category}</div>
                          <div className="text-2xs font-mono text-slate-500">ISBN: {b.isbn}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-mono text-xs font-semibold text-teal-400 bg-teal-500/10 border border-teal-500/30 px-2 py-0.5 rounded">
                            {b.shelfRackNumber}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-medium">{b.totalCopies}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">{b.availableCopies}</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            disabled={Number(b.availableCopies) <= 0}
                            onClick={() => {
                              setSelectedBook(b);
                              setShowIssueModal(true);
                            }}
                            className="px-3 py-1 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-500 disabled:opacity-40 disabled:hover:bg-teal-600 shadow-sm transition-all"
                          >
                            Issue Book
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Borrows Circulation Tab */}
      {activeTab === 'borrows' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          {activeBorrows.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No active books currently borrowed. All inventory accounted for in shelf racks.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-850/80 uppercase tracking-wider text-2xs font-semibold text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Book Title</th>
                    <th className="py-3.5 px-4">Borrower Name & ID</th>
                    <th className="py-3.5 px-4">Issue Date</th>
                    <th className="py-3.5 px-4">Due Date</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Return</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {activeBorrows.map((borrow) => (
                    <tr key={borrow._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-white">{borrow.bookTitle}</td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-200 font-medium">{borrow.borrowerName}</div>
                        <div className="text-2xs font-mono text-slate-500">{borrow.admissionOrEmployeeNumber}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-400">{borrow.issueDate}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-amber-400">{borrow.dueDate}</td>
                      <td className="py-3.5 px-4">
                        <Badge variant="warning" dot>Issued</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleReturnBook(borrow._id)}
                          className="px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
                        >
                          Check In & Return
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL: Issue Book */}
      <Modal
        isOpen={showIssueModal}
        onClose={() => setShowIssueModal(false)}
        title={`Issue Book: ${selectedBook?.title}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleIssueBook} className="space-y-4">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
            <p><strong>Title:</strong> {selectedBook?.title}</p>
            <p><strong>Author:</strong> {selectedBook?.author}</p>
            <p><strong>Barcode / Shelf:</strong> {selectedBook?.barcode} ({selectedBook?.shelfRackNumber})</p>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Borrower Full Name *
            </label>
            <input
              type="text"
              required
              value={issueForm.borrowerName}
              onChange={(e) => setIssueForm({ ...issueForm, borrowerName: e.target.value })}
              placeholder="e.g. Aarav Sharma"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Admission Number / Employee ID *
            </label>
            <input
              type="text"
              required
              value={issueForm.admissionOrEmployeeNumber}
              onChange={(e) => setIssueForm({ ...issueForm, admissionOrEmployeeNumber: e.target.value })}
              placeholder="e.g. ADM-2026-001"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Lending Duration (Days) *
            </label>
            <select
              value={issueForm.days}
              onChange={(e) => setIssueForm({ ...issueForm, days: Number(e.target.value) })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500"
            >
              <option value={7}>7 Days (1 Week)</option>
              <option value={14}>14 Days (Standard School Lending)</option>
              <option value={21}>21 Days (3 Weeks)</option>
              <option value={30}>30 Days (Monthly Faculty Issue)</option>
            </select>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowIssueModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              className="bg-teal-600 hover:bg-teal-500"
            >
              Confirm Circulation Issue
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LibraryManagement;

