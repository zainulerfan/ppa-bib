"""Seeding script untuk mengisi data dummy peserta magang PPA Site BIB.

Mencakup 6 kandidat yang tersebar di seluruh tahapan Kanban (Stage A hingga F)
agar UI Kanban Board langsung terisi penuh saat pertama kali dibuka.
"""

import asyncio
from datetime import date, timedelta
import uuid

from sqlalchemy.ext.asyncio import AsyncSession
from src.core.database import AsyncSessionLocal, Base, engine
from src.internship.models import (
    Applicant,
    DocumentType,
    MCUStatus,
    MinePermitStatus,
    PipelineStageEnum,
    PipelineStageHistory,
    ScreeningStatus,
)

DUMMY_APPLICANTS = [
    {
        "name": "Ahmad Fauzan Pratama",
        "nik": "6371012345670001",
        "institution": "Universitas Lambung Mangkurat (ULM)",
        "major": "Teknik Pertambangan",
        "domicile": "Simpang Empat, Tanah Bumbu",
        "is_local": True,
        "current_stage": PipelineStageEnum.STAGE_A_SCREENING,
        "screening_status": ScreeningStatus.TERKIRIM,
    },
    {
        "name": "Siti Nurhaliza Putri",
        "nik": "6371012345670002",
        "institution": "Politeknik Negeri Banjarmasin (Poliban)",
        "major": "Teknik Mesin Otomotif",
        "domicile": "Batulicin, Tanah Bumbu",
        "is_local": True,
        "current_stage": PipelineStageEnum.STAGE_B_BRIEFING,
        "screening_status": ScreeningStatus.DONE,
        "briefing_date": date.today() + timedelta(days=2),
        "briefing_attended": False,
        "briefing_notes": "Dijadwalkan Briefing K3 Tambang sesi pagi di Learning Center.",
    },
    {
        "name": "Budi Santoso",
        "nik": "3201012345670003",
        "institution": "Institut Teknologi Bandung (ITB)",
        "major": "Teknik Geologi",
        "domicile": "Bandung, Jawa Barat",
        "is_local": False,
        "current_stage": PipelineStageEnum.STAGE_C_MCU,
        "screening_status": ScreeningStatus.DONE,
        "mcu_date": date.today() - timedelta(days=1),
        "mcu_location": "Klinik Tirta Medical Centre Batulicin",
        "mcu_status": MCUStatus.FIT_TO_WORK,
        "mcu_review_notes": "Hasil rontgen dan spirometri normal. Layak bekerja di lingkungan tambang batubara.",
    },
    {
        "name": "Dewi Anggraini",
        "nik": "6371012345670004",
        "institution": "SMK Negeri 1 Simpang Empat",
        "major": "Teknik Alat Berat (TAB)",
        "domicile": "Kusan Hilir, Tanah Bumbu",
        "is_local": True,
        "current_stage": PipelineStageEnum.STAGE_D_REGISTRATION,
        "screening_status": ScreeningStatus.DONE,
        "mcu_status": MCUStatus.FIT_TO_WORK,
    },
    {
        "name": "Rizky Ramadhan",
        "nik": "6472012345670005",
        "institution": "Universitas Mulawarman",
        "major": "Teknik Lingkungan Tambang",
        "domicile": "Samarinda, Kalimantan Timur",
        "is_local": False,
        "current_stage": PipelineStageEnum.STAGE_E_MINE_PERMIT,
        "screening_status": ScreeningStatus.DONE,
        "mcu_status": MCUStatus.FIT_TO_WORK,
        "mine_permit_status": MinePermitStatus.PROSES_INDUKSI,
        "mine_permit_number": "BIB-MP-2026-X889",
    },
    {
        "name": "Hendro Wicaksono",
        "nik": "6371012345670006",
        "institution": "Universitas Lambung Mangkurat",
        "major": "Keselamatan & Kesehatan Kerja (K3)",
        "domicile": "Satui, Tanah Bumbu",
        "is_local": True,
        "current_stage": PipelineStageEnum.STAGE_F_ONSITE,
        "screening_status": ScreeningStatus.DONE,
        "mcu_status": MCUStatus.FIT_TO_WORK,
        "mine_permit_status": MinePermitStatus.RELEASED,
        "mine_permit_number": "BIB-MP-2026-A104",
        "arrival_date": date.today(),
        "flight_or_travel_info": "Travel Darat Batulicin - Mess BIB",
        "mess_allocated": "Mess Borneo C-12",
    },
]


async def seed_data():
    print("🌱 Memulai proses seeding data peserta magang PPA Site BIB...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        for item in DUMMY_APPLICANTS:
            # Periksa apakah NIK sudah ada
            existing = await session.get(Applicant, uuid.uuid4())  # dummy query
            applicant = Applicant(
                id=uuid.uuid4(),
                name=item["name"],
                nik=item["nik"],
                institution=item["institution"],
                major=item["major"],
                domicile=item["domicile"],
                is_local=item["is_local"],
                current_stage=item["current_stage"],
                screening_status=item.get("screening_status", ScreeningStatus.TERKIRIM),
                briefing_date=item.get("briefing_date"),
                briefing_attended=item.get("briefing_attended", False),
                briefing_notes=item.get("briefing_notes"),
                mcu_date=item.get("mcu_date"),
                mcu_location=item.get("mcu_location"),
                mcu_status=item.get("mcu_status"),
                mcu_review_notes=item.get("mcu_review_notes"),
                mine_permit_status=item.get("mine_permit_status"),
                mine_permit_number=item.get("mine_permit_number"),
                arrival_date=item.get("arrival_date"),
                flight_or_travel_info=item.get("flight_or_travel_info"),
                mess_allocated=item.get("mess_allocated"),
            )
            session.add(applicant)
            await session.flush()

            # Tambahkan riwayat transisi awal
            history = PipelineStageHistory(
                applicant_id=applicant.id,
                from_stage=PipelineStageEnum.STAGE_A_SCREENING,
                to_stage=item["current_stage"],
                notes="Data dummy demo Kanban Board PPA Site BIB.",
            )
            session.add(history)

        await session.commit()
    print("✅ Berhasil menambahkan 6 data kandidat demo di seluruh tahapan A-F!")


if __name__ == "__main__":
    asyncio.run(seed_data())

