import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { SelectedFilesList } from "@/components/SelectedFilesList";
import {
  imageConversionSchema,
  maxFilesPerConversion,
  maxImageFileSizeBytes,
  supportedImageExtensions,
  type ImageConversionFormValues,
  formatBytes,
} from "@/lib/validations/image-conversion";

interface ImageConverterFormProps {
  isSubmitting: boolean;
  onSubmit: (files: File[]) => Promise<void>;
}

export function ImageConverterForm({
  isSubmitting,
  onSubmit,
}: ImageConverterFormProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const form = useForm<ImageConversionFormValues>({
    resolver: zodResolver(imageConversionSchema),
    defaultValues: {
      files: [],
    },
  });

  const files = form.watch("files");
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  const previews = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files],
  );

  useEffect(() => {
    return () => {
      for (const preview of previews) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [previews]);

  function mergeFiles(fileList: FileList | File[]) {
    const merged = [...files];

    for (const file of Array.from(fileList)) {
      const exists = merged.some(
        (item) =>
          item.name === file.name &&
          item.size === file.size &&
          item.lastModified === file.lastModified,
      );

      if (!exists) {
        merged.push(file);
      }
    }

    form.setValue("files", merged, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  }

  function removeFile(index: number) {
    form.setValue(
      "files",
      files.filter((_, currentIndex) => currentIndex !== index),
      {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      },
    );
  }

  async function submit(values: ImageConversionFormValues) {
    await onSubmit(values.files);
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h2 className="panel-title">Upload your images</h2>
        <p className="panel-text">
          Convert multiple pictures into lightweight WebP files with one click.
        </p>
      </div>

      <form className="converter-form" onSubmit={form.handleSubmit(submit)}>
        <div
          className={`dropzone ${isDragging ? "dropzone-active" : ""}`}
          role="button"
          tabIndex={0}
          aria-label="Upload image files"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              if (!isSubmitting) {
                inputRef.current?.click();
              }
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            if (event.currentTarget === event.target) {
              setIsDragging(false);
            }
          }}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            mergeFiles(event.dataTransfer.files);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={supportedImageExtensions.join(",")}
            className="hidden-input"
            disabled={isSubmitting}
            onChange={(event) => {
              if (event.target.files) {
                mergeFiles(event.target.files);
                event.target.value = "";
              }
            }}
          />
          <p className="dropzone-title">Drag and drop images here</p>
          <p className="panel-text">or click to choose files from your computer</p>
        </div>

        <div className="upload-summary">
          <div className="upload-summary-item">
            <span className="summary-label">Selected files</span>
            <strong>{files.length}</strong>
          </div>
          <div className="upload-summary-item">
            <span className="summary-label">Total upload size</span>
            <strong>{formatBytes(totalSize)}</strong>
          </div>
        </div>

        <div className="helper-row">
          <p className="panel-text">
            Up to {maxFilesPerConversion} files, {formatBytes(maxImageFileSizeBytes)} each.
          </p>
          <p className="panel-text">
            Supported: {supportedImageExtensions.join(", ")}
          </p>
        </div>

        {form.formState.errors.files && (
          <p className="error-message">{form.formState.errors.files.message}</p>
        )}

        <SelectedFilesList
          files={files}
          previews={previews}
          onRemove={removeFile}
        />

        <div className="actions-row">
          <button
            type="button"
            className="ghost-button"
            disabled={!files.length || isSubmitting}
            onClick={() =>
              form.reset({
                files: [],
              })
            }
          >
            Clear files
          </button>
          <button
            type="submit"
            className="primary-button"
            disabled={isSubmitting || files.length === 0}
          >
            {isSubmitting ? "Converting..." : "Convert to WebP"}
          </button>
        </div>
      </form>
    </section>
  );
}
