import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { KanbanCard } from './KanbanCard';

const STAGE_THEMES = {
  STAGE_A_SCREENING: {
    accent: 'border-blue-500',
    badge: 'bg-blue-100 text-blue-700',
    dot: 'bg-blue-500',
  },
  STAGE_B_BRIEFING: {
    accent: 'border-purple-500',
    badge: 'bg-purple-100 text-purple-700',
    dot: 'bg-purple-500',
  },
  STAGE_C_MCU: {
    accent: 'border-sky-500',
    badge: 'bg-sky-100 text-sky-700',
    dot: 'bg-sky-500',
  },
  STAGE_D_REGISTRATION: {
    accent: 'border-indigo-500',
    badge: 'bg-indigo-100 text-indigo-700',
    dot: 'bg-indigo-500',
  },
  STAGE_E_MINE_PERMIT: {
    accent: 'border-emerald-500',
    badge: 'bg-emerald-100 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  STAGE_F_ONSITE: {
    accent: 'border-teal-600',
    badge: 'bg-teal-100 text-teal-800',
    dot: 'bg-teal-600',
  },
};

export const KanbanColumn = ({ column }) => {
  const theme = STAGE_THEMES[column.stage] || {
    accent: 'border-slate-400',
    badge: 'bg-slate-100 text-slate-700',
    dot: 'bg-slate-400',
  };

  return (
    <div className="flex flex-col w-80 shrink-0 bg-slate-200/70 rounded-2xl p-3 border border-slate-300/80 shadow-sm">
      {/* Column Header */}
      <div className={`border-t-4 ${theme.accent} bg-white rounded-xl p-3 mb-3 shadow-sm`}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${theme.dot}`}></span>
            <span className="text-xs font-black text-slate-400 tracking-wider">
              TAHAP {column.stage_letter}
            </span>
          </div>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${theme.badge}`}>
            {column.applicants?.length || 0}
          </span>
        </div>
        <h3 className="font-bold text-slate-800 text-sm leading-tight">
          {column.stage_title.replace(/^Tahap [A-F]:\s*/, '')}
        </h3>
      </div>

      {/* Droppable Card Area */}
      <Droppable droppableId={column.stage}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 overflow-y-auto max-h-[calc(100vh-220px)] p-1 rounded-xl transition-colors duration-200 ${
              snapshot.isDraggingOver ? 'bg-sky-100/50 ring-2 ring-[#009FE3]/40 ring-inset' : ''
            }`}
          >
            {column.applicants?.map((applicant, idx) => (
              <KanbanCard key={applicant.id} applicant={applicant} index={idx} />
            ))}
            {provided.placeholder}

            {(!column.applicants || column.applicants.length === 0) && !snapshot.isDraggingOver && (
              <div className="h-32 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center text-slate-400 text-xs font-medium">
                Tarik kartu ke sini
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
};

