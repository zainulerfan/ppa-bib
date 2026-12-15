"""Internship Domain Service.

Menampung seluruh logika bisnis pergerakan pipeline Kanban,
pencarian data, agregasi board summary, dan manajemen dokumen.
"""

from typing import List, Optional
import uuid

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from src.core.storage import storage_service
from src.internship.models import (
    Applicant,
    ApplicantDocument,
    DocumentType,
    PipelineStageEnum,
    PipelineStageHistory,
)
from src.internship.schemas import (
    ApplicantCreate,
    ApplicantResponse,
    KanbanBoardSummaryResponse,
    KanbanColumn,
    StageTransitionUpdate,
)

STAGE_METADATA = [
    {
        "stage": PipelineStageEnum.STAGE_A_SCREENING,
        "letter": "A",
        "title": "Tahap A: Screening & Berkas Awal",
    },
    {
        "stage": PipelineStageEnum.STAGE_B_BRIEFING,
        "letter": "B",
        "title": "Tahap B: Penjadwalan Briefing",
    },
    {
        "stage": PipelineStageEnum.STAGE_C_MCU,
        "letter": "C",
        "title": "Tahap C: Medical Check Up (MCU)",
    },
    {
        "stage": PipelineStageEnum.STAGE_D_REGISTRATION,
        "letter": "D",
        "title": "Tahap D: Registrasi & Dokumen SPDK",
    },
    {
        "stage": PipelineStageEnum.STAGE_E_MINE_PERMIT,
        "letter": "E",
        "title": "Tahap E: Pengajuan Mine Permit Site BIB",
    },
    {
        "stage": PipelineStageEnum.STAGE_F_ONSITE,
        "letter": "F",
        "title": "Tahap F: Kedatangan Onsite BIB",
    },
]

ALLOWED_DOC_MIMES = {
    "application/pdf": ".pdf",
}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


class InternshipService:
    @staticmethod
    async def get_applicants(
        db: AsyncSession,
        stage: Optional[PipelineStageEnum] = None,
        search: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> List[Applicant]:
        """Mengambil daftar peserta dengan opsi filter tahapan dan pencarian teks."""
        stmt = (
            select(Applicant)
            .options(selectinload(Applicant.documents))
            .order_by(Applicant.created_at.desc())
        )

        if stage:
            stmt = stmt.where(Applicant.current_stage == stage)

        if search:
            search_term = f"%{search.strip()}%"
            stmt = stmt.where(
                or_(
                    Applicant.name.ilike(search_term),
                    Applicant.nik.like(search_term),
                    Applicant.institution.ilike(search_term),
                    Applicant.major.ilike(search_term),
                )
            )

        stmt = stmt.limit(limit).offset(offset)
        result = await db.scalars(stmt)
        return list(result.all())

    @staticmethod
    async def get_board_summary(db: AsyncSession) -> KanbanBoardSummaryResponse:
        """Mengambil ringkasan Kanban board dikelompokkan 6 tahap (A-F)."""
        stmt = (
            select(Applicant)
            .options(selectinload(Applicant.documents))
            .order_by(Applicant.created_at.desc())
        )
        result = await db.scalars(stmt)
        all_applicants = list(result.all())

        # Grouping berdasarkan stage
        stage_buckets = {item["stage"]: [] for item in STAGE_METADATA}
        for applicant in all_applicants:
            if applicant.current_stage in stage_buckets:
                stage_buckets[applicant.current_stage].append(
                    ApplicantResponse.model_validate(applicant)
                )

        columns: List[KanbanColumn] = []
        for meta in STAGE_METADATA:
            stage_items = stage_buckets.get(meta["stage"], [])
            columns.append(
                KanbanColumn(
                    stage=meta["stage"],
                    stage_title=meta["title"],
                    stage_letter=meta["letter"],
                    count=len(stage_items),
                    applicants=stage_items,
                )
            )

        return KanbanBoardSummaryResponse(
            total_applicants=len(all_applicants),
            columns=columns,
        )

    @staticmethod
    async def create_applicant(
        db: AsyncSession,
        payload: ApplicantCreate,
    ) -> Applicant:
        """Mendaftarkan peserta magang baru (Tahap A)."""
        query = select(Applicant).where(Applicant.nik == payload.nik)
        existing = await db.scalar(query)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Kandidat dengan NIK {payload.nik} sudah terdaftar dalam sistem.",
            )

        applicant = Applicant(**payload.model_dump())
        db.add(applicant)
        await db.flush()

        # Audit initial stage
        history = PipelineStageHistory(
            applicant_id=applicant.id,
            from_stage=PipelineStageEnum.STAGE_A_SCREENING,
            to_stage=PipelineStageEnum.STAGE_A_SCREENING,
            notes="Pendaftaran kandidat baru oleh tim HC.",
        )
        db.add(history)
        await db.commit()

        return await InternshipService.get_applicant_by_id(db, applicant.id)

    @staticmethod
    async def transition_stage(
        db: AsyncSession,
        applicant_id: uuid.UUID,
        payload: StageTransitionUpdate,
    ) -> Applicant:
        """Memindahkan kartu kandidat di Kanban Board dan memperbarui metadata."""
        applicant = await InternshipService.get_applicant_entity(db, applicant_id)
        previous_stage = applicant.current_stage

        applicant.current_stage = payload.target_stage

        update_data = payload.model_dump(
            exclude_unset=True,
            exclude={"target_stage", "notes"},
        )
        for field, value in update_data.items():
            setattr(applicant, field, value)

        # Audit transition
        history = PipelineStageHistory(
            applicant_id=applicant.id,
            from_stage=previous_stage,
            to_stage=payload.target_stage,
            notes=payload.notes,
        )
        db.add(history)

        await db.commit()
        return await InternshipService.get_applicant_by_id(db, applicant_id)

    @staticmethod
    async def upload_document(
        db: AsyncSession,
        applicant_id: uuid.UUID,
        doc_type: DocumentType,
        file: UploadFile,
    ) -> ApplicantDocument:
        """Upload berkas persyaratan (Tahap D)."""
        applicant = await InternshipService.get_applicant_entity(db, applicant_id)

        filename_lower = (file.filename or "").lower()
        if file.content_type not in ALLOWED_DOC_MIMES or not filename_lower.endswith(".pdf"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Format berkas tidak valid. Hanya dokumen berformat PDF (.pdf) yang diperbolehkan.",
            )

        file_bytes = await file.read()
        if len(file_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Ukuran file melebihi batas maksimal 5 MB.",
            )

        ext = ALLOWED_DOC_MIMES[file.content_type]
        file_dest = f"{applicant.id}/{doc_type.value}_{uuid.uuid4().hex[:8]}{ext}"
        saved_path = await storage_service.save_file(file_bytes, file_dest)

        # Replace existing document of same type if present
        existing_doc = next((d for d in applicant.documents if d.doc_type == doc_type), None)
        if existing_doc:
            # Delete existing record
            await db.delete(existing_doc)
            await db.flush()
        doc_record = ApplicantDocument(
            applicant_id=applicant.id,
            doc_type=doc_type,
            original_filename=file.filename or f"{doc_type.value}{ext}",
            file_path=saved_path,
            file_size_bytes=len(file_bytes),
            mime_type=file.content_type,
        )
        db.add(doc_record)
        await db.commit()
        await db.refresh(doc_record)

        return doc_record

    @staticmethod
    async def get_applicant_entity(db: AsyncSession, applicant_id: uuid.UUID) -> Applicant:
        applicant = await db.get(Applicant, applicant_id)
        if not applicant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Peserta magang dengan ID {applicant_id} tidak ditemukan.",
            )
        return applicant

    @staticmethod
    async def get_applicant_by_id(db: AsyncSession, applicant_id: uuid.UUID) -> Applicant:
        stmt = (
            select(Applicant)
            .options(
                selectinload(Applicant.documents),
                selectinload(Applicant.stage_histories),
            )
            .where(Applicant.id == applicant_id)
        )
        res = await db.scalar(stmt)
        if not res:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Peserta magang dengan ID {applicant_id} tidak ditemukan.",
            )
        return res

    @staticmethod
    async def get_applicant_by_nik(db: AsyncSession, nik: str) -> Applicant:
        stmt = (
            select(Applicant)
            .options(
                selectinload(Applicant.documents),
                selectinload(Applicant.stage_histories),
            )
            .where(Applicant.nik == nik)
        )
        res = await db.scalar(stmt)
        if not res:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Data pendaftaran dengan NIK tersebut tidak ditemukan.",
            )
        return res

    @staticmethod
    async def upload_document_by_nik(
        db: AsyncSession,
        nik: str,
        doc_type: DocumentType,
        file: UploadFile,
    ) -> ApplicantDocument:
        applicant = await InternshipService.get_applicant_by_nik(db, nik)
        allowed_stages = [
            PipelineStageEnum.STAGE_B_BRIEFING,
            PipelineStageEnum.STAGE_C_MCU,
            PipelineStageEnum.STAGE_D_REGISTRATION,
        ]
        if applicant.current_stage not in allowed_stages:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unggah dokumen persyaratan mandiri hanya tersedia mulai Tahap B (sebelum Briefing) hingga Tahap D (Registrasi & SPDK).",
            )
        return await InternshipService.upload_document(
            db=db,
            applicant_id=applicant.id,
            doc_type=doc_type,
            file=file,
        )

