import ky from "ky";
import { env } from "@/env";

export const api = ky.create({
  prefixUrl: env.VITE_API_BASE_URL,
  timeout: 30000,
});
