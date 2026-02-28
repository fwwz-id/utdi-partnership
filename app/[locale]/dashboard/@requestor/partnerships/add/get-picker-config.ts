"use server";

import env from "@/lib/env";

export async function getPickerConfig() {
  return {
    clientId: env.GOOGLE_CLIENT_ID,
  };
}
