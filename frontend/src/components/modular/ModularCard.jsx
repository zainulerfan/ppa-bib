import React from 'react';

export const ModularCard = ({ title, subtitle, badge, children, className = '' }) => {
  return (
    <div className={`bg-white rounded-2xl border border-[#DDDDDD] p-4 sm:p-5 shadow-sm space-y-3.5 ${className}`}>
      {(title || badge) && (
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#F1F1F1]">
          <div>
            {title && <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#282829]">{title}</h4>}
            {subtitle && <p className="text-[11px] text-[#828890] mt-0.5">{subtitle}</p>}
          </div>
          {badge}
        </div>
      )}
      {children}
    </div>
  );
};

