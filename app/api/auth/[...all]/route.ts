import { auth } from "@/lib/auth/server"; // path to your auth file
import { toNextJsHandler } from "better-auth/next-js";

/** Ensures Request AsyncLocalStorage is available for `cookies()` in the nextCookies() after hook. */
export const dynamic = "force-dynamic"

export const { POST, GET } = toNextJsHandler(auth);