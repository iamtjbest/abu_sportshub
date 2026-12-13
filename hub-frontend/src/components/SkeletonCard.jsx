import React from 'react';

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
      <div className="h-5 w-1/3 rounded skeleton-shimmer" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div key={idx} className="h-4 w-full rounded skeleton-shimmer" />
      ))}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center">
      <p className="font-display font-semibold text-slate-800">{title}</p>
      <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
