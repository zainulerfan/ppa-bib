import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const ModularAccordion = ({ title, badge, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-2xl border border-[#DDDDDD] bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left bg-[#F5F5F5] hover:bg-[#EFEFEF] transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-bold text-[#282829] truncate">{title}</span>
          {badge !== undefined && badge !== null && (
            <span className="px-2 py-0.5 rounded-full bg-white border border-[#DDDDDD] text-[10px] font-bold text-[#454545]">
              {badge}
            </span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#828890] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && <div className="p-4 border-t border-[#DDDDDD]">{children}</div>}
    </div>
  );
};

