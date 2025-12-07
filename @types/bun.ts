declare module "bun" {
    interface Env {
        DATABASE_URL: string,
        DATABASE_USER: string,
        DATABASE_PASSWORD: string,
        DATABASE_HOST: string,
        DATABASE_PORT: number,
        DATABASE_NAME: string,

        GOOGLE_CLIENT_ID: string,
        GOOGLE_CLIENT_SECRET: string
    }
}

export { }