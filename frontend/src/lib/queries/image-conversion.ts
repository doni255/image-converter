import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/http";
import type { ImageConversionResponse } from "@/types/image-conversion";

export function useConvertImages() {
  return useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();

      for (const file of files) {
        formData.append("files", file);
      }

      return api
        .post("convert/webp", {
          body: formData,
        })
        .json<ImageConversionResponse>();
    },
  });
}
