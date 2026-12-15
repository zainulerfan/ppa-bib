"""Storage Service Abstraction.

Menerapkan Protocol/Interface agar mudah di-swap antara Local File System
dan Object Storage (AWS S3 / MinIO).
"""

from pathlib import Path
from typing import Protocol
import aiofiles

from src.core.config import settings


class StorageProvider(Protocol):
    async def save_file(self, file_bytes: bytes, destination_path: str) -> str:
        """Menyimpan file dan mengembalikan path/URI file."""
        ...

    async def get_file_path(self, path: str) -> Path:
        """Mengambil path file lokal untuk serving/streaming."""
        ...


class LocalStorageProvider:
    def __init__(self, base_dir: str = settings.LOCAL_STORAGE_DIR):
        self.base_dir = Path(base_dir)
        self.base_dir.mkdir(parents=True, exist_ok=True)

    async def save_file(self, file_bytes: bytes, destination_path: str) -> str:
        full_path = self.base_dir / destination_path
        full_path.parent.mkdir(parents=True, exist_ok=True)

        async with aiofiles.open(full_path, "wb") as f:
            await f.write(file_bytes)

        return str(full_path.as_posix())

    async def get_file_path(self, path: str) -> Path:
        return Path(path)


storage_service = LocalStorageProvider()

