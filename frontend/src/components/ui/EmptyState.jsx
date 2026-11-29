import React from 'react';
import { Sprout } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Sprout,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`text-center py-14 px-6 bg-white rounded-xl border border-[#E5E7EB] space-y-3 ${className}`}
    >
      <div className="w-12 h-12 rounded-xl bg-[#E9F5EE] text-[#176B45] flex items-center justify-center mx-auto border border-[#176B45]/15">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
        {title}
      </h3>
      {description && (
        <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
