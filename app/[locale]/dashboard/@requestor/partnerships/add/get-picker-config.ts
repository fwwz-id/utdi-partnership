"use server";

import env from "@/lib/env";

export async function getPickerConfig() {
  return {
    apiKey: process.env.NEXT_PUBLIC_GOOGLE_API_KEY || "",
    clientId: env.GOOGLE_CLIENT_ID,
  };
}
