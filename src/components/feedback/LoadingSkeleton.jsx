import React from 'react';

export const LoadingSkeleton = ({ lines = 4, className = '' }) => {
  return (
    <div className={`space-y-3 animate-pulse ${className}`}>
      <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3"></div>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-slate-100 dark:bg-slate-850 rounded-md"
          style={{ width: `${85 - (i % 3) * 15}%` }}
        ></div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;

