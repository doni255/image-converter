# image-converter

Separate frontend and backend project for uploading images and converting them to WebP.

## Structure

- `frontend`: React + Vite client
- `backend`: FastAPI server

## Run the backend

```bash
cd backend
python3 -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

The backend runs at `http://localhost:8000` and exposes:

- `GET /health`
- `POST /api/convert/webp`

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend expects the backend at `http://localhost:8000/api`.

If you need a different backend URL, set:

```bash
VITE_API_BASE_URL=http://localhost:8000/api
```
