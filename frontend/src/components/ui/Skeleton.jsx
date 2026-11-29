import React from 'react';

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse bg-[#F0F2F0] rounded-lg ${className}`} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden p-3 space-y-3 animate-pulse">
      <div className="aspect-4/3 bg-[#F4F7F5] rounded-lg w-full" />
      <div className="space-y-2 px-1">
        <div className="flex justify-between">
          <div className="h-4 bg-[#F0F2F0] rounded w-24" />
          <div className="h-4 bg-[#F0F2F0] rounded w-12" />
        </div>
        <div className="h-5 bg-[#F0F2F0] rounded w-3/4" />
        <div className="h-3.5 bg-[#F4F7F5] rounded w-1/2" />
        <div className="pt-3 border-t border-[#F0F2F0] flex justify-between items-center">
          <div className="h-6 bg-[#F0F2F0] rounded w-20" />
          <div className="h-8 bg-[#F0F2F0] rounded-lg w-24" />
        </div>
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 space-y-3 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-3.5 bg-[#F0F2F0] rounded w-24" />
        <div className="w-8 h-8 bg-[#F4F7F5] rounded-lg" />
      </div>
      <div className="h-7 bg-[#F0F2F0] rounded w-28" />
      <div className="h-3 bg-[#F4F7F5] rounded w-32" />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[#F8FAF9] p-6 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 h-72 animate-pulse" />
      </div>
    </div>
  );
}

export default Skeleton;
