import React from 'react';

export const FormSection = ({ number, title, subtitle, badge, children, className = '' }) => {
  return (
    <section
      className={`bg-white rounded-2xl border border-[#DDDDDD] p-4 sm:p-5 shadow-sm space-y-4 ${className}`}
    >
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#F1F1F1]">
        <div className="flex items-start gap-2.5 min-w-0">
          {number && (
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#282829] text-white text-[11px] font-extrabold font-mono shrink-0 mt-0.5">
              {number}
            </span>
          )}
          <div className="min-w-0">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#282829]">
              {title}
            </h4>
            {subtitle && (
              <p className="text-[11px] text-[#828890] mt-0.5 leading-relaxed">{subtitle}</p>
            )}
          </div>
        </div>
        {badge && <div className="shrink-0">{badge}</div>}
      </div>
      <div>{children}</div>
    </section>
  );
};

