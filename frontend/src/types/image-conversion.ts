export interface ImageConversionResult {
  success: boolean;
  original_name: string;
  webp_name: string | null;
  original_size: number | null;
  converted_size: number | null;
  saved_percent: number | null;
  content_type: string | null;
  content_base64: string | null;
  error: string | null;
}

export interface ImageConversionSummary {
  total_files: number;
  converted_files: number;
  failed_files: number;
  total_original_size: number;
  total_converted_size: number;
  total_saved_bytes: number;
  total_saved_percent: number;
  quality: number;
}

export interface ImageConversionResponse {
  results: ImageConversionResult[];
  summary: ImageConversionSummary;
}
