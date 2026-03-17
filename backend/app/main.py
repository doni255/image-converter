from __future__ import annotations

import base64
import os
from typing import Optional

import asyncpg
from fastapi import FastAPI, File, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from pydantic import BaseModel, Field

from app.services.image_conversion import (
    MAX_FILES_PER_REQUEST,
    WEBP_QUALITY,
    ImageConversionError,
    convert_to_webp,
    validate_image_file,
)

load_dotenv()


class ImageConversionResult(BaseModel):
    success: bool = Field(...)
    original_name: str = Field(...)
    webp_name: Optional[str] = Field(default=None)
    original_size: Optional[int] = Field(default=None)
    converted_size: Optional[int] = Field(default=None)
    saved_percent: Optional[float] = Field(default=None)
    content_type: Optional[str] = Field(default=None)
    content_base64: Optional[str] = Field(default=None)
    error: Optional[str] = Field(default=None)


class ImageConversionSummary(BaseModel):
    total_files: int = Field(...)
    converted_files: int = Field(...)
    failed_files: int = Field(...)
    total_original_size: int = Field(...)
    total_converted_size: int = Field(...)
    total_saved_bytes: int = Field(...)
    total_saved_percent: float = Field(...)
    quality: int = Field(...)


class ImageConversionResponse(BaseModel):
    results: list[ImageConversionResult] = Field(default_factory=list)
    summary: ImageConversionSummary = Field(...)


app = FastAPI(
    title="image-converter",
    version="0.1.0",
    description="Convert uploaded images into WebP files.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check() -> dict[str, str]:
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        return {"status": "healthy", "database": "not_configured"}

    try:
        connection = await asyncpg.connect(database_url)
        await connection.fetchval("SELECT 1")
        await connection.close()
        return {"status": "healthy", "database": "connected"}
    except Exception:
        return {"status": "degraded", "database": "unreachable"}


@app.post("/api/convert/webp", response_model=ImageConversionResponse)
async def convert_images(
    files: list[UploadFile] = File(...),
) -> ImageConversionResponse:
    if not files:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload at least one image.",
        )

    if len(files) > MAX_FILES_PER_REQUEST:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"You can upload up to {MAX_FILES_PER_REQUEST} files per request.",
        )

    results: list[ImageConversionResult] = []
    total_original_size = 0
    total_converted_size = 0
    converted_files = 0

    for upload in files:
        file_bytes = await upload.read()
        validation_error = validate_image_file(upload.filename, len(file_bytes))

        if validation_error:
            results.append(
                ImageConversionResult(
                    success=False,
                    original_name=upload.filename or "upload",
                    error=validation_error,
                )
            )
            await upload.close()
            continue

        try:
            converted = convert_to_webp(file_bytes, upload.filename or "upload")
            total_original_size += converted.original_size
            total_converted_size += converted.converted_size
            converted_files += 1

            results.append(
                ImageConversionResult(
                    success=True,
                    original_name=converted.original_name,
                    webp_name=converted.webp_name,
                    original_size=converted.original_size,
                    converted_size=converted.converted_size,
                    saved_percent=converted.saved_percent,
                    content_type=converted.content_type,
                    content_base64=base64.b64encode(converted.content_bytes).decode("ascii"),
                )
            )
        except ImageConversionError as error:
            results.append(
                ImageConversionResult(
                    success=False,
                    original_name=upload.filename or "upload",
                    error=str(error),
                )
            )
        finally:
            await upload.close()

    failed_files = len(results) - converted_files
    total_saved_bytes = total_original_size - total_converted_size
    total_saved_percent = (
        round((1 - total_converted_size / total_original_size) * 100, 1)
        if total_original_size > 0
        else 0.0
    )

    return ImageConversionResponse(
        results=results,
        summary=ImageConversionSummary(
            total_files=len(files),
            converted_files=converted_files,
            failed_files=failed_files,
            total_original_size=total_original_size,
            total_converted_size=total_converted_size,
            total_saved_bytes=total_saved_bytes,
            total_saved_percent=total_saved_percent,
            quality=WEBP_QUALITY,
        ),
    )
