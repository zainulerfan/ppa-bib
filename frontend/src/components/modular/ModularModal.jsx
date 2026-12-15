import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const ModularModalHeader = ({ title, subtitle, badges, onClose }) => (
  <div className="bg-[#282829] px-5 sm:px-6 py-4 text-white flex items-start justify-between border-b border-[#454545]/50 border-t-4 border-t-[#E4000C] shrink-0">
    <div className="min-w-0 pr-3">
      {badges && <div className="flex flex-wrap items-center gap-2 mb-1.5">{badges}</div>}
      <h2 className="text-base sm:text-lg font-black tracking-tight truncate">{title}</h2>
      {subtitle && <p className="text-xs text-slate-300 font-mono truncate mt-0.5">{subtitle}</p>}
    </div>
    <button
      type="button"
      onClick={onClose}
      aria-label="Tutup modal"
      className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
    >
      <X className="w-5 h-5" />
    </button>
  </div>
);

export const ModularModalTabs = ({ tabs = [], activeTab, onTabChange }) => {
  if (!tabs.length) return null;
  return (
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
                ? 'border-[#E4000C] text-[#282829] bg-white/70'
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
  );
};

export const ModularModal = ({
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
      {/* Backdrop gelap transparan */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Center Modular Modal: Desktop 850-1050px, Tablet 90vw, Mobile hampir penuh, max-h 85vh */}
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full md:w-[90vw] lg:w-[960px] max-w-[1050px] max-h-[92vh] sm:max-h-[85vh] bg-white rounded-2xl border border-[#DDDDDD] shadow-2xl flex flex-col overflow-hidden"
      >
        <ModularModalHeader title={title} subtitle={subtitle} badges={badges} onClose={onClose} />
        <ModularModalTabs tabs={tabs} activeTab={activeTab} onTabChange={onTabChange} />

        {feedback && <div className="px-5 sm:px-6 pt-3.5 shrink-0">{feedback}</div>}

        {/* Independent Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#F1F1F1]/50">
          {children}
        </div>

        {/* Sticky Footer */}
        {footer && (
          <div className="px-5 sm:px-6 py-3.5 bg-white border-t border-[#DDDDDD] shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

