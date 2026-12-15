import React, { useState, useEffect } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import { KanbanColumn } from './KanbanColumn';
import api from '../api/axios';

export const KanbanBoard = ({ initialData, onRefresh }) => {
  const [columns, setColumns] = useState(initialData?.columns || []);
  const [movingId, setMovingId] = useState(null);

  useEffect(() => {
    if (initialData?.columns) {
      setColumns(initialData.columns);
    }
  }, [initialData]);

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    // Drop di luar board atau di tempat yang sama
    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const sourceColIndex = columns.findIndex((c) => c.stage === source.droppableId);
    const destColIndex = columns.findIndex((c) => c.stage === destination.droppableId);

    if (sourceColIndex === -1 || destColIndex === -1) return;

    // Simpan snapshot untuk rollback jika request gagal
    const previousColumns = JSON.parse(JSON.stringify(columns));

    // Clone columns untuk pembaruan optimistik (Instant UI Feedback)
    const newColumns = [...columns];
    const sourceCol = { ...newColumns[sourceColIndex] };
    const destCol = { ...newColumns[destColIndex] };

    const sourceApplicants = [...sourceCol.applicants];
    const [movedApplicant] = sourceApplicants.splice(source.index, 1);

    if (sourceColIndex === destColIndex) {
      // Reordering di kolom yang sama
      sourceApplicants.splice(destination.index, 0, movedApplicant);
      sourceCol.applicants = sourceApplicants;
      newColumns[sourceColIndex] = sourceCol;
      setColumns(newColumns);
      return;
    }

    // Pemindahan antar tahapan berbeda
    const destApplicants = [...destCol.applicants];
    const updatedApplicant = {
      ...movedApplicant,
      current_stage: destination.droppableId,
    };
    destApplicants.splice(destination.index, 0, updatedApplicant);

    sourceCol.applicants = sourceApplicants;
    sourceCol.count = sourceApplicants.length;

    destCol.applicants = destApplicants;
    destCol.count = destApplicants.length;

    newColumns[sourceColIndex] = sourceCol;
    newColumns[destColIndex] = destCol;

    // Terapkan ke state lokal seketika
    setColumns(newColumns);
    setMovingId(draggableId);

    try {
      // Panggil backend FastAPI
      await api.patch(`/applicants/${draggableId}/stage`, {
        target_stage: destination.droppableId,
        notes: `Dipindahkan via Kanban Board ke Tahap ${destCol.stage_letter}`,
      });
      // Sukses: sinkronisasi ulang data di background
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error('Gagal memperbarui tahapan kandidat:', error);
      alert('Gagal memindahkan kartu kandidat. Perubahan dibatalkan.');
      // Rollback ke posisi semula jika network / server error
      setColumns(previousColumns);
    } finally {
      setMovingId(null);
    }
  };

  return (
    <div className="relative">
      {movingId && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-full shadow-lg border border-slate-700 flex items-center gap-2 animate-pulse">
          <div className="w-2 h-2 rounded-full bg-[#009FE3] animate-ping"></div>
          Menyimpan pergerakan tahapan...
        </div>
      )}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-6 kanban-scroll items-start min-h-[calc(100vh-180px)]">
          {columns.map((col) => (
            <KanbanColumn key={col.stage} column={col} />
          ))}
        </div>
      </DragDropContext>
    </div>
  );
};

