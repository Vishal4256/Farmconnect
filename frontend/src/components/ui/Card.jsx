import React from 'react';

export function Card({ children, className = '', hover = false, padding = 'p-6', ...props }) {
  return (
    <div
      className={`bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${
        hover ? 'hover:border-[#176B45]/40 hover:shadow-[0_4px_12px_-2px_rgba(31,41,55,0.06)] transition-all duration-200' : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F0F2F0] ${className}`}>
      <div>
        {title && (
          <h3 className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
            {title}
          </h3>
        )}
        {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export default Card;
