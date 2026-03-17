import { useState } from "react";
import { ImageConverterForm } from "@/components/ImageConverterForm";
import { ConversionResults } from "@/components/ConversionResults";
import { useConvertImages } from "@/lib/queries/image-conversion";

type StatusVariant = "success" | "warning";

function App() {
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [statusVariant, setStatusVariant] = useState<StatusVariant>("success");
  const mutation = useConvertImages();

  async function handleConvert(files: File[]) {
    const result = await mutation.mutateAsync(files);

    if (result.summary.failed_files > 0) {
      setStatusVariant("warning");
      setStatusMessage(
        `${result.summary.converted_files} converted and ${result.summary.failed_files} failed.`,
      );
      return;
    }

    setStatusVariant("success");
    setStatusMessage(`${result.summary.converted_files} images converted successfully.`);
  }

  return (
    <main className="app-shell">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">image-converter</span>
          <h1>Convert picture files into WebP</h1>
          <p className="hero-text">
            Upload JPG, PNG, BMP, TIFF, or GIF files, let the backend convert them,
            and download optimized WebP images one by one.
          </p>
          <div className="step-list">
            <span>1. Add images</span>
            <span>2. Click convert</span>
            <span>3. Download results</span>
          </div>
          {statusMessage && (
            <p
              className={`status-message ${
                statusVariant === "success" ? "success-message" : "warning-message"
              }`}
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      <section className="workspace-grid">
        <ImageConverterForm
          isSubmitting={mutation.isPending}
          onSubmit={handleConvert}
        />
        <ConversionResults
          result={mutation.data}
          isLoading={mutation.isPending}
          errorMessage={mutation.error?.message}
        />
      </section>
    </main>
  );
}

export default App;
