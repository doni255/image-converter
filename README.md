# image-converter

Project kecil untuk upload gambar dan convert ke WebP.

## Struktur folder

- `frontend`: React + Vite (UI upload, convert, download)
- `backend`: FastAPI + Pillow (proses konversi)

## Menjalankan di lokal

### 1) Jalankan backend

```bash
cd backend
python3 -m pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Cek backend:

- `GET http://127.0.0.1:8000/health`
- `POST http://127.0.0.1:8000/api/convert/webp`

### 2) Jalankan frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend default mengarah ke:

- `http://localhost:8000/api`

Jika backend kamu jalan di port lain (misal `8001`), buat file `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8001/api
```

Lalu restart frontend (`npm run dev` ulang).

## Optional: konek ke Neon

Project ini tetap bisa jalan tanpa Neon (convert in-memory).
Neon hanya opsional untuk cek koneksi database / pengembangan fitur berikutnya.

1. Siapkan env backend:

```bash
cd backend
cp .env.example .env
```

2. Isi `DATABASE_URL` di `backend/.env` dengan connection string Neon.
3. Restart backend.
4. Cek `http://127.0.0.1:8000/health`:
   - `database: "connected"` artinya Neon tersambung.

## Troubleshooting cepat

### `TypeError: Failed to fetch` di frontend

Biasanya backend belum jalan atau URL API frontend salah.

Checklist:
- backend bisa dibuka di `http://127.0.0.1:8000/health`
- `frontend/.env` benar (`VITE_API_BASE_URL`)
- frontend sudah direstart setelah ubah `.env`

### `ModuleNotFoundError: No module named 'asyncpg'`

Install ulang dependency backend:

```bash
cd backend
python3 -m pip install -r requirements.txt
```

### Port `8000` sudah dipakai

Jalankan backend di port lain:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

Lalu sesuaikan `VITE_API_BASE_URL` frontend ke `http://127.0.0.1:8001/api`.
