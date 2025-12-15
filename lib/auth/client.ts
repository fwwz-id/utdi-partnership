import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

import { Auth } from "./server";

export const { signIn, signOut, useSession } = createAuthClient({
    /** The base URL of the server (optional if you're using the same domain) */
    plugins: [inferAdditionalFields<Auth>()]
})