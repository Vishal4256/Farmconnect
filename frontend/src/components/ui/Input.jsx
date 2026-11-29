import React from 'react';

export function Input({
  label,
  error,
  hint,
  icon: Icon,
  rightElement,
  className = '',
  wrapperClassName = '',
  id,
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);

  return (
    <div className={`space-y-1.5 ${wrapperClassName}`}>
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-[#1F2937]">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          id={inputId}
          className={`w-full bg-white border ${
            error ? 'border-[#DC2626] focus:ring-[#DC2626]/20' : 'border-[#E5E7EB] focus:border-[#176B45] focus:ring-[#176B45]/15'
          } rounded-[10px] py-2.5 ${Icon ? 'pl-10' : 'px-3.5'} ${
            rightElement ? 'pr-10' : 'pr-3.5'
          } text-sm text-[#1F2937] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
            {rightElement}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}
      {hint && !error && <p className="text-xs text-[#64748B]">{hint}</p>}
    </div>
  );
}

export function Select({
  label,
  error,
  icon: Icon,
  children,
  className = '',
  wrapperClassName = '',
  id,
  ...props
}) {
  const selectId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);

  return (
    <div className={`space-y-1.5 ${wrapperClassName}`}>
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold text-[#1F2937]">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <select
          id={selectId}
          className={`w-full bg-white border ${
            error ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-[#176B45] focus:ring-[#176B45]/15'
          } rounded-[10px] py-2.5 ${Icon ? 'pl-10' : 'px-3.5'} pr-8 text-sm text-[#1F2937] transition-colors focus:outline-none focus:ring-2 cursor-pointer ${className}`}
          {...props}
        >
          {children}
        </select>
      </div>
      {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}
    </div>
  );
}

export function Textarea({
  label,
  error,
  className = '',
  wrapperClassName = '',
  id,
  ...props
}) {
  const areaId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);

  return (
    <div className={`space-y-1.5 ${wrapperClassName}`}>
      {label && (
        <label htmlFor={areaId} className="block text-xs font-semibold text-[#1F2937]">
          {label}
        </label>
      )}
      <textarea
        id={areaId}
        className={`w-full bg-white border ${
          error ? 'border-[#DC2626]' : 'border-[#E5E7EB] focus:border-[#176B45] focus:ring-[#176B45]/15'
        } rounded-[10px] p-3 text-sm text-[#1F2937] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}
    </div>
  );
}

export default Input;
