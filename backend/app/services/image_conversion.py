from __future__ import annotations

from dataclasses import dataclass
from io import BytesIO
from pathlib import Path

from PIL import Image, UnidentifiedImageError

SUPPORTED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".bmp",
    ".tiff",
    ".tif",
    ".gif",
}
WEBP_QUALITY = 70
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024
MAX_FILES_PER_REQUEST = 10


class ImageConversionError(Exception):
    """Raised when an uploaded image cannot be converted."""


@dataclass
class ConvertedImage:
    original_name: str
    webp_name: str
    original_size: int
    converted_size: int
    saved_percent: float
    content_type: str
    content_bytes: bytes


def validate_image_file(filename: str | None, file_size: int) -> str | None:
    if not filename:
        return "Missing file name."

    extension = Path(filename).suffix.lower()
    if extension not in SUPPORTED_EXTENSIONS:
        supported = ", ".join(sorted(SUPPORTED_EXTENSIONS))
        return f"Unsupported file extension. Supported formats: {supported}"

    if file_size == 0:
        return "The uploaded file is empty."

    if file_size > MAX_FILE_SIZE_BYTES:
        return "The uploaded file exceeds the 10 MB limit."

    return None


def convert_to_webp(file_bytes: bytes, original_name: str) -> ConvertedImage:
    try:
        with Image.open(BytesIO(file_bytes)) as image:
            if image.mode in ("RGBA", "LA") or (
                image.mode == "P" and "transparency" in image.info
            ):
                normalized_image = image.convert("RGBA")
            else:
                normalized_image = image.convert("RGB")

            output = BytesIO()
            normalized_image.save(output, "WEBP", quality=WEBP_QUALITY)
            converted_bytes = output.getvalue()
    except UnidentifiedImageError as error:
        raise ImageConversionError("The uploaded file is not a readable image.") from error
    except OSError as error:
        raise ImageConversionError("The uploaded image could not be converted.") from error

    original_size = len(file_bytes)
    converted_size = len(converted_bytes)
    saved_percent = (
        round((1 - converted_size / original_size) * 100, 1)
        if original_size > 0
        else 0.0
    )

    return ConvertedImage(
        original_name=original_name,
        webp_name=f"{Path(original_name).stem}.webp",
        original_size=original_size,
        converted_size=converted_size,
        saved_percent=saved_percent,
        content_type="image/webp",
        content_bytes=converted_bytes,
    )
