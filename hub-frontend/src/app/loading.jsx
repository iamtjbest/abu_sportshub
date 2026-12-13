import React from 'react';
import { SkeletonCard } from '../components/SkeletonCard';

export default function Loading() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <SkeletonCard lines={4} />
      <div className="grid md:grid-cols-2 gap-6">
        <SkeletonCard lines={5} />
        <SkeletonCard lines={5} />
      </div>
    </div>
  );
}
