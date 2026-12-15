import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Building2, GraduationCap, MapPin, FileCheck, Calendar } from 'lucide-react';

export const KanbanCard = ({ applicant, index }) => {
  return (
    <Draggable draggableId={String(applicant.id)} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white rounded-xl p-4 mb-3 border shadow-sm transition-all duration-200 select-none ${
            snapshot.isDragging
              ? 'border-[#009FE3] shadow-xl ring-2 ring-[#009FE3]/30 rotate-1 scale-105 z-50 bg-sky-50/50'
              : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
          }`}
        >
          {/* Header Kartu: Status & Badges */}
          <div className="flex items-center justify-between mb-2">
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                applicant.is_local
                  ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                  : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
              }`}
            >
              {applicant.is_local ? 'Lokal (Kalsel)' : 'Non-Lokal'}
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              NIK: {applicant.nik ? applicant.nik.slice(0, 6) + '...' : '-'}
            </span>
          </div>

          {/* Nama Kandidat */}
          <h4 className="font-bold text-slate-800 text-sm leading-snug mb-2 line-clamp-1 group-hover:text-[#009FE3]">
            {applicant.name}
          </h4>

          {/* Info Institusi & Jurusan */}
          <div className="space-y-1.5 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 truncate">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{applicant.institution}</span>
            </div>
            <div className="flex items-center gap-1.5 truncate">
              <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{applicant.major}</span>
            </div>
            <div className="flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{applicant.domicile}</span>
            </div>
          </div>

          {/* Footer Kartu: Dokumen & Status */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <div className="flex items-center gap-1">
              <FileCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>{applicant.documents?.length || 0} berkas</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
              {applicant.screening_status}
            </span>
          </div>
        </div>
      )}
    </Draggable>
  );
};

