import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Library,
  BookOpen,
  Search,
  CheckCircle,
  RotateCcw
} from 'lucide-react';

export const LibraryManagement = () => {
  const { user } = useAuth();
  const canCirculate = ['super_admin', 'school_owner', 'principal', 'librarian'].includes(user?.role);

  const [activeTab, setActiveTab] = useState('catalog');
  const [books, setBooks] = useState([]);
  const [activeBorrows, setActiveBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 p-6 rounded-3xl border border-slate-200/90 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-teal-700 text-xs font-bold uppercase tracking-wider mb-1">
            <Library className="w-4 h-4 text-teal-600" />
            <span>Library Circulation & ISBN Catalog</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Library Catalog, Barcode Issues & Overdue Fines
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Career Convent High School Garhi • ISBN tracking, rack locations, student/faculty lending & 14-day return counters.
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

      {/* Tabs */}
      <div className="border-b border-slate-200 flex items-center space-x-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'catalog'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Book Titles Catalog ({books.length})</span>
        </button>

        {canCirculate && (
          <button
            onClick={() => setActiveTab('borrows')}
            className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
              activeTab === 'borrows'
                ? 'border-teal-600 text-teal-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Active Book Circulation ({activeBorrows.length})</span>
          </button>
        )}
      </div>

      {activeTab === 'catalog' && (
        <div className="space-y-4">
          <div className="bg-white/95 border border-slate-200/90 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
              {['All', 'Science & Physics', 'Mathematics', 'Chemistry', 'History & Social Science', 'English Literature'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-teal-600 text-white shadow-sm'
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
                placeholder="Search title, author, barcode..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-teal-600"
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
                      <th className="py-3.5 px-4">Book Title & Author</th>
                      <th className="py-3.5 px-4">Category & ISBN</th>
                      <th className="py-3.5 px-4">Shelf Location</th>
                      <th className="py-3.5 px-4">Total Copies</th>
                      <th className="py-3.5 px-4">Available</th>
                      {canCirculate && <th className="py-3.5 px-4 text-right">Circulation</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {books.map((b) => (
                      <tr key={b._id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900 text-sm">{b.title}</div>
                          <div className="text-2xs text-slate-500">By {b.author}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-slate-700 font-medium">{b.category}</div>
                          <div className="text-2xs font-mono text-slate-400">ISBN: {b.isbn}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-lg">
                            {b.shelfRackNumber}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-700">{b.totalCopies}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">{b.availableCopies}</td>
                        {canCirculate && (
                          <td className="py-3.5 px-4 text-right">
                            <button
                              disabled={Number(b.availableCopies) <= 0}
                              onClick={() => {
                                setSelectedBook(b);
                                setShowIssueModal(true);
                              }}
                              className="px-3 py-1.5 text-xs font-bold rounded-xl bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-40 shadow-sm transition-all"
                            >
                              Issue Book
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'borrows' && canCirculate && (
        <div className="bg-white/95 border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm">
          {activeBorrows.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              No active books currently borrowed. All inventory accounted for in shelf racks.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 uppercase tracking-wider text-2xs font-bold text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4">Book Title</th>
                    <th className="py-3.5 px-4">Borrower Name & ID</th>
                    <th className="py-3.5 px-4">Issue Date</th>
                    <th className="py-3.5 px-4">Due Date</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Return</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeBorrows.map((borrow) => (
                    <tr key={borrow._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{borrow.bookTitle}</td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-800 font-semibold">{borrow.borrowerName}</div>
                        <div className="text-2xs font-mono text-slate-500">{borrow.admissionOrEmployeeNumber}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">{borrow.issueDate}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-amber-600">{borrow.dueDate}</td>
                      <td className="py-3.5 px-4">
                        <Badge variant="warning" dot>Issued</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleReturnBook(borrow._id)}
                          className="px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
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
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
            <p><strong className="text-slate-900">Title:</strong> {selectedBook?.title}</p>
            <p><strong className="text-slate-900">Author:</strong> {selectedBook?.author}</p>
            <p><strong className="text-slate-900">Barcode / Shelf:</strong> {selectedBook?.barcode} ({selectedBook?.shelfRackNumber})</p>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Borrower Full Name *</label>
            <input
              type="text"
              required
              value={issueForm.borrowerName}
              onChange={(e) => setIssueForm({ ...issueForm, borrowerName: e.target.value })}
              placeholder="e.g. Aarav Sharma"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-600"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Admission Number / Employee ID *</label>
            <input
              type="text"
              required
              value={issueForm.admissionOrEmployeeNumber}
              onChange={(e) => setIssueForm({ ...issueForm, admissionOrEmployeeNumber: e.target.value })}
              placeholder="e.g. ADM-2026-001"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-600 font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Lending Duration (Days) *</label>
            <select
              value={issueForm.days}
              onChange={(e) => setIssueForm({ ...issueForm, days: Number(e.target.value) })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-600"
            >
              <option value={7}>7 Days (1 Week)</option>
              <option value={14}>14 Days (Standard School Lending)</option>
              <option value={21}>21 Days (3 Weeks)</option>
              <option value={30}>30 Days (Monthly Faculty Issue)</option>
            </select>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowIssueModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting}>
              Confirm Circulation Issue
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LibraryManagement;
