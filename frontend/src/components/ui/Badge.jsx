import React from 'react';

const BADGE_VARIANTS = {
  brand: 'bg-[#E9F5EE] text-[#176B45] border-[#176B45]/20',
  success: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  warning: 'bg-amber-50 text-[#D97706] border-amber-200',
  error: 'bg-red-50 text-[#DC2626] border-red-200',
  info: 'bg-blue-50 text-[#2563EB] border-blue-200',
  neutral: 'bg-[#F4F7F5] text-[#64748B] border-[#E5E7EB]',
  solid: 'bg-[#176B45] text-white border-transparent',
};

export default function Badge({
  children,
  variant = 'brand',
  className = '',
  dot = false,
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${BADGE_VARIANTS[variant] || BADGE_VARIANTS.brand} ${className}`}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />}
      {children}
    </span>
  );
}
