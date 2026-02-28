import { createEnv } from "@t3-oss/env-nextjs";

import z4 from "zod/v4";

const env = createEnv({
    server: {
        DEBUG: z4.coerce.boolean(),

        DATABASE_URL: z4.string(),
        DIRECT_URL: z4.string(),
        DATABASE_USER: z4.string(),
        DATABASE_PASSWORD: z4.string(),
        DATABASE_HOST: z4.string(),
        DATABASE_PORT: z4.coerce.number(),
        DATABASE_NAME: z4.string(),

        GOOGLE_CLIENT_ID: z4.string(),
        GOOGLE_CLIENT_SECRET: z4.string(),

        S3_ACCESS_KEY_ID: z4.string(),
        S3_SECRET_ACCESS_KEY: z4.string(),
        S3_REGION: z4.string(),
        S3_BUCKET_NAME: z4.string(),
        S3_ENDPOINT_URL: z4.string().optional(),

        NODE_ENV: z4.enum(['development', 'production', 'testing'])
    },
    client: {
        NEXT_PUBLIC_GOOGLE_API_KEY: z4.string(),
        NEXT_PUBLIC_GOOGLE_CLIENT_ID: z4.string(),
    },
    runtimeEnv: {
        DEBUG: process.env.DEBUG,

        DATABASE_URL: process.env.DATABASE_URL,
        DIRECT_URL: process.env.DIRECT_URL,
        DATABASE_USER: process.env.DATABASE_USER,
        DATABASE_PASSWORD: process.env.DATABASE_PASSWORD,
        DATABASE_HOST: process.env.DATABASE_HOST,
        DATABASE_PORT: process.env.DATABASE_PORT,
        DATABASE_NAME: process.env.DATABASE_NAME,

        GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
        GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,

        S3_ACCESS_KEY_ID: process.env.S3_ACCESS_KEY_ID,
        S3_SECRET_ACCESS_KEY: process.env.S3_SECRET_ACCESS_KEY,
        S3_REGION: process.env.S3_REGION,
        S3_BUCKET_NAME: process.env.S3_BUCKET_NAME,
        S3_ENDPOINT_URL: process.env.S3_ENDPOINT_URL,

        NODE_ENV: process.env.NODE_ENV || 'development',
        NEXT_PUBLIC_GOOGLE_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_API_KEY,
        NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    },
    skipValidation: process.env.SKIP_ENV_VALIDATION !== undefined,
})

export default env;