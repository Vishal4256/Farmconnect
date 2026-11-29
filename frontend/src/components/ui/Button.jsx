import React from 'react';

const VARIANTS = {
  primary: 'bg-[#176B45] hover:bg-[#125537] text-white border border-transparent shadow-xs',
  secondary: 'bg-white hover:bg-[#F8FAF9] text-[#1F2937] border border-[#E5E7EB] shadow-xs',
  outline: 'bg-transparent hover:bg-[#E9F5EE] text-[#176B45] border border-[#176B45]/30 hover:border-[#176B45]',
  ghost: 'bg-transparent hover:bg-[#F4F7F5] text-[#64748B] hover:text-[#1F2937] border border-transparent',
  danger: 'bg-[#DC2626] hover:bg-red-700 text-white border border-transparent shadow-xs',
  dangerOutline: 'bg-white hover:bg-red-50 text-[#DC2626] border border-red-200',
};

const SIZES = {
  xs: 'px-2.5 py-1.5 text-xs rounded-lg gap-1.5',
  sm: 'px-3.5 py-2 text-xs rounded-[10px] gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-[10px] gap-2',
  lg: 'px-6 py-3 text-sm rounded-[10px] gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#176B45]/25 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && (
        <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
      )}
      {children}
    </button>
  );
}
