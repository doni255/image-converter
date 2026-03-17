import { formatBytes } from "@/lib/validations/image-conversion";
import type { ImageConversionResponse, ImageConversionResult } from "@/types/image-conversion";

interface ConversionResultsProps {
  result?: ImageConversionResponse;
  isLoading: boolean;
  errorMessage?: string;
}

function base64ToBlob(base64Content: string, contentType: string) {
  const binary = window.atob(base64Content);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new Blob([bytes], { type: contentType });
}

function downloadResult(item: ImageConversionResult) {
  if (!item.content_base64 || !item.content_type || !item.webp_name) {
    return;
  }

  const blob = base64ToBlob(item.content_base64, item.content_type);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = item.webp_name;
  anchor.click();

  URL.revokeObjectURL(url);
}

function downloadAll(results: ImageConversionResult[]) {
  const successfulResults = results.filter(
    (item) => item.success && item.content_base64 && item.content_type && item.webp_name,
  );
  for (const item of successfulResults) {
    downloadResult(item);
  }
}

export function ConversionResults({
  result,
  isLoading,
  errorMessage,
}: ConversionResultsProps) {
  const successfulResults =
    result?.results.filter(
      (item) => item.success && item.content_base64 && item.content_type && item.webp_name,
    ) ?? [];

  return (
    <section className="panel results-panel">
      <div className="panel-header">
        <h2 className="panel-title">Conversion results</h2>
        <p className="panel-text">
          Download each converted WebP file after processing finishes.
        </p>
      </div>

      {isLoading && <p className="status-message">Uploading and converting your images...</p>}

      {!isLoading && errorMessage && (
        <p className="status-message error-message">{errorMessage}</p>
      )}

      {!isLoading && !errorMessage && !result && (
        <p className="panel-text">
          Your batch summary and download buttons will appear here.
        </p>
      )}

      {result && (
        <div className="results-content">
          {!!successfulResults.length && (
            <button
              type="button"
              className="primary-button"
              onClick={() => downloadAll(successfulResults)}
            >
              Download all converted files
            </button>
          )}

          <div className="summary-grid">
            <div className="summary-card">
              <span className="summary-label">Converted</span>
              <strong>{result.summary.converted_files}</strong>
            </div>
            <div className="summary-card">
              <span className="summary-label">Failed</span>
              <strong>{result.summary.failed_files}</strong>
            </div>
            <div className="summary-card">
              <span className="summary-label">Total saved</span>
              <strong>{result.summary.total_saved_percent.toFixed(1)}%</strong>
            </div>
          </div>

          <div className="result-list">
            {result.results.map((item) => (
              <article
                key={`${item.original_name}-${item.webp_name ?? "failed"}`}
                className="result-item"
              >
                <div>
                  <div className="result-title-row">
                    <p className="file-name">{item.original_name}</p>
                    <span className={item.success ? "badge success" : "badge error"}>
                      {item.success ? "Converted" : "Failed"}
                    </span>
                  </div>

                  {item.success ? (
                    <>
                      <p className="panel-text">
                        {formatBytes(item.original_size ?? 0)} to{" "}
                        {formatBytes(item.converted_size ?? 0)}
                      </p>
                      <p className="panel-text success-text">
                        Saved {(item.saved_percent ?? 0).toFixed(1)}%
                      </p>
                    </>
                  ) : (
                    <p className="error-message">
                      {item.error ?? "Unable to convert this file."}
                    </p>
                  )}
                </div>

                {item.success && (
                  <button
                    type="button"
                    className="primary-button compact-button"
                    onClick={() => downloadResult(item)}
                  >
                    Download
                  </button>
                )}
              </article>
            ))}
          </div>

          <div className="summary-footer">
            <p>
              {formatBytes(result.summary.total_original_size)} to{" "}
              {formatBytes(result.summary.total_converted_size)}
            </p>
            <p>
              Saved {formatBytes(result.summary.total_saved_bytes)} at quality{" "}
              {result.summary.quality}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
