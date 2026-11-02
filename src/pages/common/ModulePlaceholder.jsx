import React from 'react';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

export const ModulePlaceholder = ({ title, department, description, icon: Icon, features = [] }) => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex items-center space-x-4">
          {Icon && (
            <div className="w-14 h-14 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-xl">
              <Icon className="w-7 h-7" />
            </div>
          )}
          <div>
            <div className="flex items-center space-x-2">
              <Badge variant="primary" size="xs">{department}</Badge>
              <span className="text-2xs text-slate-400">Institutional Module</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1 tracking-tight">
              {title}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">{description}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Badge variant="success" size="sm">
            <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-500" />
            RBAC Protected ({user?.role})
          </Badge>
        </div>
      </div>

      {/* Module Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((feat, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-brand-500/40 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {feat.name}
              </span>
              <span className="text-2xs bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-300 font-semibold px-2 py-0.5 rounded-full">
                {feat.tag || 'Active'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              {feat.desc}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-2xs font-semibold text-brand-600 dark:text-brand-400 cursor-pointer hover:underline">
              <span>Access Module Workflows</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ModulePlaceholder;

