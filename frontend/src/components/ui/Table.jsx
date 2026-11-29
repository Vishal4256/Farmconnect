import React from 'react';

export function Table({ children, className = '' }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white">
      <table className={`w-full text-left border-collapse text-xs ${className}`}>
        {children}
      </table>
    </div>
  );
}

export function TableHead({ children }) {
  return (
    <thead className="bg-[#F8FAF9] border-b border-[#E5E7EB] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
      {children}
    </thead>
  );
}

export function TableBody({ children }) {
  return <tbody className="divide-y divide-[#F0F2F0] text-[#1F2937]">{children}</tbody>;
}

export function TableRow({ children, className = '' }) {
  return (
    <tr className={`hover:bg-[#F8FAF9]/80 transition-colors ${className}`}>
      {children}
    </tr>
  );
}

export function TableHeaderCell({ children, className = '' }) {
  return <th className={`py-3 px-4 font-semibold whitespace-nowrap ${className}`}>{children}</th>;
}

export function TableCell({ children, className = '' }) {
  return <td className={`py-3.5 px-4 align-middle ${className}`}>{children}</td>;
}

export default Table;
