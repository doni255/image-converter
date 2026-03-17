import { z } from "zod";

export const supportedImageExtensions = [
  ".jpg",
  ".jpeg",
  ".png",
  ".bmp",
  ".tiff",
  ".tif",
  ".gif",
] as const;

export const maxFilesPerConversion = 10;
export const maxImageFileSizeBytes = 10 * 1024 * 1024;

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getExtension(fileName: string) {
  const dotIndex = fileName.lastIndexOf(".");
  return dotIndex === -1 ? "" : fileName.slice(dotIndex).toLowerCase();
}

export const imageConversionSchema = z.object({
  files: z
    .array(z.instanceof(File))
    .min(1, "Please select at least one image.")
    .max(
      maxFilesPerConversion,
      `You can upload up to ${maxFilesPerConversion} files at once.`,
    )
    .superRefine((files, context) => {
      for (const file of files) {
        if (!supportedImageExtensions.includes(getExtension(file.name) as never)) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            message: `${file.name} is not a supported image format.`,
          });
        }

        if (file.size > maxImageFileSizeBytes) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            message: `${file.name} exceeds ${formatBytes(maxImageFileSizeBytes)}.`,
          });
        }
      }
    }),
});

export type ImageConversionFormValues = z.infer<typeof imageConversionSchema>;
