"""Pydantic v2 Schemas for Internship Domain.

Menyediakan validasi payload input, transisi Kanban Board, dan serialisasi data.
"""

from datetime import date, datetime
from typing import List, Optional
import uuid

from pydantic import BaseModel, ConfigDict, Field, field_validator

from src.internship.models import (
    DocumentType,
    MCUStatus,
    MinePermitStatus,
    PipelineStageEnum,
    ScreeningStatus,
    OnsiteStatus,
)
    DocumentType,
    MCUStatus,
    MinePermitStatus,
    PipelineStageEnum,
    ScreeningStatus,
)


class ApplicantBase(BaseModel):
    name: str = Field(..., min_length=3, max_length=150, examples=["Zainul Erfan"])
    nik: str = Field(..., min_length=16, max_length=16, pattern=r"^\d{16}$", examples=["6371012345670001"])
    institution: str = Field(..., min_length=2, max_length=200, examples=["Universitas Lambung Mangkurat"])
    major: str = Field(..., min_length=2, max_length=150, examples=["Teknik Pertambangan"])
    domicile: str = Field(..., min_length=3, max_length=255, examples=["Tanah Bumbu, Kalimantan Selatan"])
    is_local: bool = Field(default=False, description="True bila domisili lokal area Site BIB")
    whatsapp_number: Optional[str] = Field(None, description="Nomor WhatsApp aktif")


class ApplicantCreate(ApplicantBase):
    """Payload registrasi tahap A (Screening awal)."""
    whatsapp_number: str = Field(
        ...,
        pattern=r"^(?:08|628|\+628|\d)\d{9,14}$",
        description="Nomor WhatsApp aktif (10-15 digit)",
        examples=["081234567890"],
    )


class StageTransitionUpdate(BaseModel):
    """Payload pergerakan kartu di Kanban Board dari satu tahap ke tahap lain."""
    target_stage: PipelineStageEnum = Field(..., description="Target tahap Kanban yang baru")
    notes: Optional[str] = Field(None, max_length=500, description="Catatan kepindahan tahap")

    # Data pendukung opsional saat tahap berpindah
    briefing_date: Optional[date] = None
    briefing_attended: Optional[bool] = None

    mcu_date: Optional[date] = None
    mcu_location: Optional[str] = None
    mcu_status: Optional[MCUStatus] = None

    mine_permit_status: Optional[MinePermitStatus] = None
    mine_permit_number: Optional[str] = None

    arrival_date: Optional[date] = None

    mess_allocated: Optional[str] = None
    # New field for Tahap F execution status
    onsite_status: Optional[OnsiteStatus] = None


    mess_allocated: Optional[str] = None

    @field_validator("target_stage")
    @classmethod
    def validate_stage(cls, v: PipelineStageEnum) -> PipelineStageEnum:
        if v not in PipelineStageEnum:
            raise ValueError(f"Tahapan {v} tidak valid.")
        return v


class StageHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    from_stage: PipelineStageEnum
    to_stage: PipelineStageEnum
    notes: Optional[str] = None
    transition_at: datetime


class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    doc_type: DocumentType
    original_filename: str
    file_size_bytes: int
    mime_type: str
    uploaded_at: datetime


class ApplicantResponse(ApplicantBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    current_stage: PipelineStageEnum
    screening_status: ScreeningStatus

    briefing_date: Optional[date] = None
    briefing_attended: bool
    briefing_notes: Optional[str] = None

    mcu_date: Optional[date] = None
    mcu_location: Optional[str] = None
    mcu_status: Optional[MCUStatus] = None

    mine_permit_status: Optional[MinePermitStatus] = None
    mine_permit_number: Optional[str] = None

    arrival_date: Optional[date] = None
    flight_or_travel_info: Optional[str] = None
    mess_allocated: Optional[str] = None
    onsite_status: Optional[OnsiteStatus] = None
    whatsapp_number: Optional[str] = None

    created_at: datetime
    updated_at: datetime
    documents: List[DocumentResponse] = []
    stage_histories: List[StageHistoryResponse] = []


class KanbanColumn(BaseModel):
    """Model kolom Kanban untuk frontend."""
    stage: PipelineStageEnum
    stage_title: str
    stage_letter: str  # 'A', 'B', 'C', 'D', 'E', 'F'
    count: int
    applicants: List[ApplicantResponse]


class KanbanBoardSummaryResponse(BaseModel):
    """Model data lengkap Kanban Board untuk kemudahan rendering Frontend."""
    total_applicants: int
    columns: List[KanbanColumn]
