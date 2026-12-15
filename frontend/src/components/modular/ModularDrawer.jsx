import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const ModularDrawer = ({
  isOpen,
  onClose,
  title,
  subtitle,
  badges,
  tabs = [],
  activeTab,
  onTabChange,
  feedback,
  footer,
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop Overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Right Slide-Over Panel: 55-60% desktop, full width mobile */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen md:w-[60vw] lg:w-[55vw] max-w-3xl bg-white shadow-2xl flex flex-col border-l border-[#DDDDDD]">
          {/* Sticky Header (#282829 + #E4000C top accent) */}
          <div className="bg-[#282829] px-5 sm:px-6 py-4 sm:py-5 text-white flex items-start justify-between border-b border-[#454545]/50 border-t-4 border-t-[#E4000C] shrink-0">
            <div className="min-w-0 pr-3">
              {badges && <div className="flex flex-wrap items-center gap-2 mb-1.5">{badges}</div>}
              <h2 className="text-base sm:text-lg font-black tracking-tight truncate">{title}</h2>
              {subtitle && <p className="text-xs text-slate-300 font-mono truncate mt-0.5">{subtitle}</p>}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sticky Navigation Tabs */}
          {tabs.length > 0 && (
            <div className="flex overflow-x-auto border-b border-[#DDDDDD] bg-[#F5F5F5] px-4 sm:px-6 shrink-0">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => onTabChange(tab.key)}
                    className={`py-3 px-3.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                      isActive
                        ? 'border-[#E4000C] text-[#282829] bg-white/60'
                        : 'border-transparent text-[#828890] hover:text-[#282829]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && tab.badge !== null && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#DDDDDD] text-[#282829] text-[10px]">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Optional Feedback Messages */}
          {feedback && <div className="px-5 sm:px-6 pt-4 shrink-0">{feedback}</div>}

          {/* Independent Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#F1F1F1]/50">
            {children}
          </div>

          {/* Optional Sticky Footer */}
          {footer && (
            <div className="px-5 sm:px-6 py-3.5 bg-white border-t border-[#DDDDDD] shrink-0">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

