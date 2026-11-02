import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  ShieldAlert,
  Search,
  Download,
  Filter,
  RefreshCw,
  Clock,
  Terminal,
  UserCheck
} from 'lucide-react';

export const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedModule, setSelectedModule] = useState('ALL');
  const [selectedAction, setSelectedAction] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedModule !== 'ALL') params.module = selectedModule;
      if (selectedAction !== 'ALL') params.action = selectedAction;

      const res = await api.get('/superadmin/audit-logs', { params });
      if (res.data.success) {
        setLogs(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [selectedModule, selectedAction]);

  const filteredLogs = logs.filter((log) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      log.userName?.toLowerCase().includes(q) ||
      log.description?.toLowerCase().includes(q) ||
      log.ipAddress?.includes(q) ||
      log.userRole?.toLowerCase().includes(q)
    );
  });

  const handleExportCSV = () => {
    const headers = 'Timestamp,User,Role,Action,Module,IP Address,Description\n';
    const rows = filteredLogs.map(l =>
      `"${l.timestamp}","${l.userName}","${l.userRole}","${l.action}","${l.module}","${l.ipAddress}","${l.description.replace(/"/g, '""')}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const modules = ['ALL', 'AUTH', 'SYSTEM', 'SCHOOLS', 'BRANCHES', 'SETTINGS', 'ATTENDANCE', 'EXAMS', 'FEES'];
  const actions = ['ALL', 'LOGIN', 'LOGOUT', 'INITIALIZE', 'CREATE', 'UPDATE', 'DELETE', 'TOGGLE_MODULE'];

  const getActionBadgeVariant = (action) => {
    switch (action) {
      case 'LOGIN':
      case 'INITIALIZE':
        return 'success';
      case 'DELETE':
        return 'danger';
      case 'UPDATE':
      case 'TOGGLE_MODULE':
        return 'warning';
      case 'CREATE':
        return 'primary';
      default:
        return 'neutral';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <Badge variant="danger" size="xs">Security & Compliance</Badge>
            <span className="text-2xs text-slate-400">Immutable Audit Trail</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1 tracking-tight">
            Institutional Audit Logs & Security Telemetry
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Cryptographically timestamped log of all administrative actions, logins, and permission changes
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            size="sm"
            variant="secondary"
            icon={RefreshCw}
            onClick={fetchLogs}
            className="text-xs"
          >
            Refresh
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon={Download}
            onClick={handleExportCSV}
            className="text-xs"
          >
            Export Compliance CSV
          </Button>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by user, action, IP address, or details..."
              className="w-full bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-800 dark:text-slate-100 pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Action Filter */}
          <div className="flex items-center space-x-2">
            <span className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Action:</span>
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-brand-500"
            >
              {actions.map((act) => (
                <option key={act} value={act}>{act}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Module Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-2xs">
          <span className="text-slate-400 font-semibold uppercase tracking-wider mr-1">Module:</span>
          {modules.map((mod) => (
            <button
              key={mod}
              onClick={() => setSelectedModule(mod)}
              className={`px-3 py-1 rounded-full font-medium transition-colors shrink-0 ${
                selectedModule === mod
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {mod}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
            <thead className="bg-slate-50 dark:bg-slate-850/80 text-2xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Timestamp (IST)</th>
                <th className="py-3.5 px-4">Operator / User</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Module</th>
                <th className="py-3.5 px-4">IP Address</th>
                <th className="py-3.5 px-4">Activity Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center">
                    <LoadingSkeleton lines={4} />
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-400">
                    No matching audit records found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap text-2xs font-mono text-slate-500">
                      {new Date(log.timestamp).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {log.userName || 'System Auto-Engine'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-2xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-mono">
                        {log.userRole || 'super_admin'}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <Badge variant={getActionBadgeVariant(log.action)} size="xs">
                        {log.action}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-medium text-brand-600 dark:text-brand-400">
                      {log.module}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-2xs text-slate-400">
                      {log.ipAddress}
                    </td>
                    <td className="py-3 px-4 max-w-md truncate text-slate-700 dark:text-slate-300">
                      {log.description}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AuditLogs;

