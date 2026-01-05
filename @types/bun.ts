declare module "bun" {
    interface Env {
        // any number beside 0 or undefined
        DEBUG: string;

        DATABASE_URL: string,
        DIRECT_URL: string,
        DATABASE_USER: string,
        DATABASE_PASSWORD: string,
        DATABASE_HOST: string,
        DATABASE_PORT: number,
        DATABASE_NAME: string,

        GOOGLE_CLIENT_ID: string,
        GOOGLE_CLIENT_SECRET: string

        S3_ACCESS_KEY_ID: string,
        S3_SECRET_ACCESS_KEY: string,
        S3_REGION: string,
        S3_BUCKET_NAME: string,
        S3_ENDPOINT_URL?: string,
    }
}

export { }