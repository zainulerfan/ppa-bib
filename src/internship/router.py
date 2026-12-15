"""FastAPI Routes for Internship Domain.

Endpoints:
1. GET   /api/applicants/board-summary  : Ringkasan Kanban Board 6 tahap (A-F)
2. GET   /api/applicants/template/spdk   : Unduh berkas template SPDK kosong
3. GET   /api/applicants                : Ambil daftar peserta (filter stage & search)
4. GET   /api/applicants/{id}           : Ambil detail peserta lengkap
5. POST  /api/applicants                : Pendaftaran peserta baru (Tahap A)
6. PATCH /api/applicants/{id}/stage     : Memindahkan kartu Kanban board
7. POST  /api/applicants/{id}/documents : Upload berkas persyaratan (Tahap D)
"""

from pathlib import Path
from typing import List, Optional
import uuid

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    Query,
    UploadFile,
    status,
)
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.database import get_db
from src.core.security import AuthenticatedUser, get_current_user
from src.internship.models import DocumentType, PipelineStageEnum
from src.internship.schemas import (
    ApplicantCreate,
    ApplicantResponse,
    DocumentResponse,
    KanbanBoardSummaryResponse,
    StageTransitionUpdate,
)
from src.internship.service import InternshipService

router = APIRouter(prefix="/api/applicants", tags=["Internship Management"])


@router.get(
    "/board-summary",
    response_model=KanbanBoardSummaryResponse,
    summary="Ringkasan Kanban Board (6 Tahapan Magang Linear A-F)",
    description="Mengembalikan data kandidat yang telah dikelompokkan ke 6 kolom Kanban untuk kemudahan rendering frontend.",
)
async def get_kanban_board_summary(
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    """Endpoint visualisasi Kanban Board tim HR."""
    return await InternshipService.get_board_summary(db)


@router.get(
    "/template/spdk",
    summary="Unduh Format Template SPDK Kosong",
)
async def download_spdk_template():
    """Menyediakan file template Surat Pernyataan Diri dan Keluarga (SPDK) kosong."""
    template_path = Path("storage/templates/template_spdk_ppa_bib.pdf")

    if not template_path.exists():
        template_path.parent.mkdir(parents=True, exist_ok=True)
        template_path.write_bytes(b"%PDF-1.4 Format SPDK PPA Site BIB Dummy Content")

    return FileResponse(
        path=template_path,
        media_type="application/pdf",
        filename="Format_SPDK_PPA_Site_BIB.pdf",
    )


@router.get(
    "",
    response_model=List[ApplicantResponse],
    summary="Daftar Kandidat Magang (Filter & Search)",
)
async def get_applicants(
    stage: Optional[PipelineStageEnum] = Query(None, description="Filter berdasarkan tahap Kanban"),
    search: Optional[str] = Query(None, description="Cari nama, NIK, institusi, atau jurusan"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    """Mengambil daftar peserta dengan opsi filter dan pagination."""
    return await InternshipService.get_applicants(
        db=db,
        stage=stage,
        search=search,
        limit=limit,
        offset=offset,
    )


@router.get(
    "/track/{nik}",
    response_model=ApplicantResponse,
    summary="Cek Status Pendaftaran Magang Mandiri (Publik)",
    description="Melacak status terkini calon peserta magang berdasarkan 16 digit NIK secara publik.",
)
async def track_applicant_status(
    nik: str,
    db: AsyncSession = Depends(get_db),
):
    """Endpoint publik untuk peserta mengecek progres seleksi dan tahapan magang."""
    return await InternshipService.get_applicant_by_nik(db, nik)


@router.post(
    "/track/{nik}/documents",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Unggah Berkas Mandiri Tahap D oleh Peserta (Publik)",
    description="Mengunggah berkas persyaratan (KTP, CV, KK, SPDK) mandiri khusus peserta di Tahap D.",
)
async def upload_document_self_service(
    nik: str,
    doc_type: DocumentType = Form(..., description="Jenis dokumen: KTP, CV, KK, SPDK, atau SURAT_PENGANTAR"),
    file: UploadFile = File(..., description="Berkas dokumen (Khusus PDF, Max 5MB)"),
    db: AsyncSession = Depends(get_db),
):
    """Endpoint publik peserta untuk mengunggah dokumen administrasi Tahap D."""
    return await InternshipService.upload_document_by_nik(
        db=db,
        nik=nik,
        doc_type=doc_type,
        file=file,
    )


@router.get(
    "/{applicant_id}",
    response_model=ApplicantResponse,
    summary="Detail Lengkap Kandidat Magang",
)
async def get_applicant_detail(
    applicant_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    """Mengambil profil kandidat beserta seluruh riwayat berkas dan tahapan."""
    return await InternshipService.get_applicant_by_id(db, applicant_id)


@router.post(
    "",
    response_model=ApplicantResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Daftarkan Peserta Baru (Tahap A - Pendaftaran Publik)",
)
async def create_applicant(
    payload: ApplicantCreate,
    db: AsyncSession = Depends(get_db),
):
    """Pendaftaran awal peserta magang (dapat diakses publik). Otomatis masuk ke Tahap A (Screening)."""
    return await InternshipService.create_applicant(db, payload)


@router.patch(
    "/{applicant_id}/stage",
    response_model=ApplicantResponse,
    summary="Memindahkan Kartu Kandidat di Kanban Board",
)
async def transition_applicant_stage(
    applicant_id: uuid.UUID,
    payload: StageTransitionUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    """Memindahkan peserta dari satu kolom Kanban ke kolom berikutnya serta mencatat audit trail."""
    return await InternshipService.transition_stage(db, applicant_id, payload)


@router.post(
    "/{applicant_id}/documents",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload Berkas Persyaratan Peserta (Tahap D)",
)
async def upload_applicant_document(
    applicant_id: uuid.UUID,
    doc_type: DocumentType = Form(..., description="Jenis dokumen: KTP, CV, KK, SPDK, atau SURAT_PENGANTAR"),
    file: UploadFile = File(..., description="Berkas dokumen (Khusus PDF, Max 5MB)"),
    db: AsyncSession = Depends(get_db),
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    """Menangani upload berkas registrasi pada Tahap D."""
    return await InternshipService.upload_document(
        db=db,
        applicant_id=applicant_id,
        doc_type=doc_type,
        file=file,
    )
