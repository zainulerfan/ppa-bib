# Gunakan image Python ringan
FROM python:3.11-slim as builder

# Atur variabel lingkungan untuk Python
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Install dependensi sistem yang dibutuhkan untuk kompilasi C library
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Buat direktori kerja
WORKDIR /app

# Salin file requirements
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# --- Tahap Production ---
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Install runtime library untuk libpq (PostgreSQL)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy library Python yang sudah diinstall dari stage builder
COPY --from=builder /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages
COPY --from=builder /usr/local/bin /usr/local/bin

# Copy kode sumber aplikasi
COPY src/ ./src
COPY alembic.ini .
COPY migrations/ ./migrations

# Buat folder untuk penyimpanan file lokal
RUN mkdir -p /app/storage/uploads /app/storage/templates && chmod -R 777 /app/storage

# Expose port yang digunakan FastAPI
EXPOSE 8000

# Perintah untuk menjalankan aplikasi via uvicorn
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers"]

