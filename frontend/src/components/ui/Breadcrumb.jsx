import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs text-[#64748B]">
      <Link
        to="/"
        className="inline-flex items-center gap-1 hover:text-[#176B45] transition-colors font-medium"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Home</span>
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={item.label || idx}>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
            {item.to && !isLast ? (
              <Link to={item.to} className="hover:text-[#176B45] transition-colors font-medium">
                {item.label}
              </Link>
            ) : (
              <span className="text-[#1F2937] font-semibold truncate max-w-[240px]">
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
