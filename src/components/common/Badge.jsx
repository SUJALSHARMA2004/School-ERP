import React from 'react';

const variantClasses = {
  primary: 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 border-brand-200 dark:border-brand-800',
  success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  danger: 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  info: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700'
};

export const Badge = ({ children, variant = 'primary', size = 'sm', className = '' }) => {
  const sizeClass = size === 'xs' ? 'text-xs px-2 py-0.5' : 'text-xs font-medium px-2.5 py-1';
  const colorClass = variantClasses[variant] || variantClasses.neutral;

  return (
    <span className={`inline-flex items-center rounded-full border ${sizeClass} ${colorClass} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;

