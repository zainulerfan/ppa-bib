"""SQLAlchemy 2.0 Models for Internship Domain.

Mendukung alur 6 tahap pipeline magang PPA-BIB:
A (Screening) -> B (Briefing) -> C (MCU) -> D (Registration) -> E (Mine Permit) -> F (Onsite)
"""

from datetime import date, datetime
import enum
from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Enum as SQLEnum,
    ForeignKey,
    Index,
    String,
    Text,
    Uuid,
    func,
)
from typing import List, Optional
import uuid

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Enum as SQLEnum,
    ForeignKey,
    Index,
    String,
    Text,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database import Base


class PipelineStageEnum(str, enum.Enum):
    STAGE_A_SCREENING = "STAGE_A_SCREENING"
    STAGE_B_BRIEFING = "STAGE_B_BRIEFING"
    STAGE_C_MCU = "STAGE_C_MCU"
    STAGE_D_REGISTRATION = "STAGE_D_REGISTRATION"
    STAGE_E_MINE_PERMIT = "STAGE_E_MINE_PERMIT"
    STAGE_F_ONSITE = "STAGE_F_ONSITE"


class ScreeningStatus(str, enum.Enum):
    TERKIRIM = "TERKIRIM"
    PENGECEKAN = "PENGECEKAN"
    DONE = "DONE"


class MCUStatus(str, enum.Enum):
    SCHEDULED = "SCHEDULED"
    REVIEW = "REVIEW"
    FOLLOW_UP = "FOLLOW_UP"
    FIT_TO_WORK = "FIT_TO_WORK"
    UNFIT = "UNFIT"


class MinePermitStatus(str, enum.Enum):
    PENDING = "PENDING"
    DIAJUKAN = "DIAJUKAN"
    PROSES_INDUKSI = "PROSES_INDUKSI"
    RELEASED = "RELEASED"

# New enum for Tahap F execution status
class OnsiteStatus(str, enum.Enum):
    ONGOING = "ONGOING"
    COMPLETED = "COMPLETED"
    RESIGNED = "RESIGNED"

    PENDING = "PENDING"
    DIAJUKAN = "DIAJUKAN"
    PROSES_INDUKSI = "PROSES_INDUKSI"
    RELEASED = "RELEASED"


class DocumentType(str, enum.Enum):
    KTP = "KTP"
    CV = "CV"
    KK = "KK"
    SPDK = "SPDK"
    SURAT_PENGANTAR = "SURAT_PENGANTAR"


class Applicant(Base):
    """Aggregate Root: Peserta Magang PPA Site BIB."""
    __tablename__ = "internship_applicants"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid, primary_key=True, default=uuid.uuid4
    )

    # --- Tahap A: Identitas & Screening ---
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    nik: Mapped[str] = mapped_column(String(16), unique=True, index=True, nullable=False)
    whatsapp_number: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    institution: Mapped[str] = mapped_column(String(200), nullable=False)
    major: Mapped[str] = mapped_column(String(150), nullable=False)
    domicile: Mapped[str] = mapped_column(String(255), nullable=False)
    screening_status: Mapped[ScreeningStatus] = mapped_column(
        SQLEnum(ScreeningStatus, name="screening_status_enum"),
        default=ScreeningStatus.TERKIRIM,
        nullable=False,
    )

    # --- Kanban State Engine ---
    current_stage: Mapped[PipelineStageEnum] = mapped_column(
        SQLEnum(PipelineStageEnum, name="pipeline_stage_enum"),
        default=PipelineStageEnum.STAGE_A_SCREENING,
        nullable=False,
        index=True,
    )

    # --- Tahap B: Briefing ---
    briefing_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    briefing_attended: Mapped[bool] = mapped_column(Boolean, default=False)
    briefing_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # --- Tahap C: Medical Check Up (MCU) ---
    mcu_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    mcu_location: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    mcu_status: Mapped[Optional[MCUStatus]] = mapped_column(
        SQLEnum(MCUStatus, name="mcu_status_enum"),
        nullable=True,
    )
    mcu_review_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # --- Tahap E: Mine Permit & Induksi ---
    mine_permit_status: Mapped[Optional[MinePermitStatus]] = mapped_column(
        SQLEnum(MinePermitStatus, name="mine_permit_status_enum"),
        default=MinePermitStatus.PENDING,
        nullable=True,
    )
    mine_permit_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    # --- Tahap F: Kedatangan Onsite (PPA Site BIB) ---
    is_local: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="True jika lokal Kalimantan/Tanah Bumbu"
    )
    arrival_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    flight_or_travel_info: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    mess_allocated: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    # --- Tahap F: Status Magang Onsite ---
    onsite_status: Mapped[OnsiteStatus] = mapped_column(
        SQLEnum(OnsiteStatus, name="onsite_status_enum"),
        default=OnsiteStatus.ONGOING,
        nullable=False,
    )

    # Metadata
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # Relations
    documents: Mapped[List["ApplicantDocument"]] = relationship(
        "ApplicantDocument", back_populates="applicant", cascade="all, delete-orphan"
    )
    stage_histories: Mapped[List["PipelineStageHistory"]] = relationship(
        "PipelineStageHistory",
        back_populates="applicant",
        cascade="all, delete-orphan",
        order_by="PipelineStageHistory.transition_at",
    )

    __table_args__ = (
        Index("idx_applicant_stage_nik", "current_stage", "nik"),
    )


class ApplicantDocument(Base):
    """Penyimpanan Berkas Tahap D (Registrasi & Dokumen)."""
    __tablename__ = "internship_documents"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid, primary_key=True, default=uuid.uuid4
    )
    applicant_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("internship_applicants.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    doc_type: Mapped[DocumentType] = mapped_column(
        SQLEnum(DocumentType, name="document_type_enum"), nullable=False
    )
    original_filename: Mapped[str] = mapped_column(String(255), nullable=False)
    file_path: Mapped[str] = mapped_column(String(500), nullable=False)
    file_size_bytes: Mapped[int] = mapped_column(nullable=False)
    mime_type: Mapped[str] = mapped_column(String(100), nullable=False)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    applicant: Mapped["Applicant"] = relationship("Applicant", back_populates="documents")


class PipelineStageHistory(Base):
    """Audit Trail untuk Pergerakan Kartu Kanban Peserta."""
    __tablename__ = "internship_stage_histories"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid, primary_key=True, default=uuid.uuid4
    )
    applicant_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("internship_applicants.id", ondelete="CASCADE"),
        nullable=False,
    )
    from_stage: Mapped[PipelineStageEnum] = mapped_column(
        SQLEnum(PipelineStageEnum, name="pipeline_stage_enum")
    )
    to_stage: Mapped[PipelineStageEnum] = mapped_column(
        SQLEnum(PipelineStageEnum, name="pipeline_stage_enum")
    )
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    transition_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    applicant: Mapped["Applicant"] = relationship("Applicant", back_populates="stage_histories")

