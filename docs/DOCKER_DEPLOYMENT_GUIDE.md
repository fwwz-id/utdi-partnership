# Docker Deployment Guide

This guide covers deploying the UTDI Partnership Management System with Docker Compose and configuring Google OAuth for sign-in and Drive access.

## What the Docker stack runs

- `web` — Next.js application
- `database` — MariaDB for application data
- `storage` — RustFS object storage for uploaded files
- `memcache` — cache used by the application
- `migrate` — Prisma migration container
- `bucket-init` — one-time bucket bootstrap helper

## Prerequisites

- Docker Engine or Docker Desktop with Compose v2
- A public domain or local development URL
- Google Cloud project with OAuth credentials
- A copy of `.env.example` saved as `.env`

## 1) Prepare the environment file

Copy the example file and fill in the values for your environment:

```bash
cp .env.example .env
```

Generate strong secrets for sensitive keys (recommended):

```bash
openssl rand -base64 52
```

Use generated values for:

- `BETTER_AUTH_SECRET`
- `DATABASE_ROOT_PASSWORD`
- `DATABASE_PASSWORD`
- `RUSTFS_ACCESS_KEY`
- `RUSTFS_SECRET_KEY`

You can also generate and assign directly in shell:

```bash
BETTER_AUTH_SECRET="$(openssl rand -base64 52)"
DATABASE_ROOT_PASSWORD="$(openssl rand -base64 52)"
DATABASE_PASSWORD="$(openssl rand -base64 52)"
RUSTFS_ACCESS_KEY="$(openssl rand -base64 52)"
RUSTFS_SECRET_KEY="$(openssl rand -base64 52)"
```

Then copy those values into your `.env` file.

Minimum variables to review:

- `DATABASE_URL` and `DIRECT_URL`
- `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_NAME`, `DATABASE_ROOT_PASSWORD`
- `DATABASE_HOST` and `DATABASE_PORT`
- `BETTER_AUTH_URL` and `BETTER_AUTH_SECRET`
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- `RUSTFS_ACCESS_KEY` and `RUSTFS_SECRET_KEY`
- `S3_BUCKET_NAME`
- `WEB_PORT` if port `3000` is already in use

For Docker Compose deployments, keep the database host pointing at the Compose service name:

```dotenv
DATABASE_HOST=database
DATABASE_PORT=3306
DATABASE_URL="mysql://<user>:<password>@database:3306/<database-name>"
DIRECT_URL="mysql://<user>:<password>@database:3306/<database-name>"
BETTER_AUTH_URL=https://oia.utdi.ac.id
```

If you are testing locally, `BETTER_AUTH_URL` can be `http://localhost:3000`.

## 2) Set up Google OAuth

The app uses Google sign-in through Better Auth and requests Drive permissions for document features.

### 2.1 Create a new Google Cloud project

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project for the UTDI deployment.

![Create new project in organization](assets/create-new-project-in-org.png)

### 2.2 Go to OAuth consent screen

1. In Google Cloud Console, open **APIs & Services**.
2. Open **OAuth consent screen**.

![Go to OAuth consent screen](assets/go-to-oauth-consent-screen.png)

### 2.3 Set up Branding (app name, support email, app logo)

1. Fill in the application branding information.
2. Set app name and user support email.
3. (Optional) Upload app logo.

![Setup branding app name user support email and app logo](assets/setup-branding-app-name-user-support-email-app-logo.png)

### 2.4 Set authorized domain and developer contact info

1. Add your app domain in **Authorized domains**.
2. Add developer contact email.
3. Save and continue.

![Set app domain authorized domain and developer contact info](assets/set-app-domain-authorized-domain-n-developer-contact-info.png)

### 2.5 Make sure user type is Internal-only (for same domain users)

1. Set app user type to **Internal** when your organization requires domain-restricted login.
2. Confirm only users under the same Google Workspace domain can sign in.

![Make sure only internal users can login](assets/make-sure-only-for-internal-means-only-email-w-same-domain-can-login.png)

### 2.6 Create a new OAuth client

1. Create a **Web application** OAuth client.
2. Add the authorized JavaScript origins.
3. Add the authorized redirect URIs.
4. Copy the client ID and client secret into `.env`.

![Create new OAuth client and store client ID/client secret](assets/create-new-oauth-client-please-store-client-id-n-client-secret.png)

Recommended values:

- **Authorized JavaScript origins**
  - `http://localhost:3000`
  - `https://oia.utdi.ac.id`
- **Authorized redirect URIs**
  - `http://localhost:3000/api/auth/callback/google`
  - `https://oia.utdi.ac.id/api/auth/callback/google`

### 2.7 Configure OAuth scopes

Add the scopes used by this application.

Drive scopes are required so the app can read/select files from Google Drive during partnership document workflows.

- `openid`
- `email`
- `profile`
- `https://www.googleapis.com/auth/drive.readonly`
- `https://www.googleapis.com/auth/drive.file`

![Add Google Drive scopes](assets/add-drive-scope.png)

### 2.8 Fill the OAuth env vars

```dotenv
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
BETTER_AUTH_URL=https://oia.utdi.ac.id
```

## 3) Bootstrap the first deployment

Use the dedicated Docker bootstrap script to build the stack, run migrations, initialize storage, and create the first admin account:

```bash
bash scripts/bootstrap-first-deploy.sh --email yagus.cahyadi@utdi.ac.id --name "Yagus Cahyadi"
```

This script uses Docker only, so people do not need Bun installed locally.

If you want to inspect the commands before running them, use dry-run mode:

```bash
bash scripts/bootstrap-first-deploy.sh --email yagus.cahyadi@utdi.ac.id --name "Yagus Cahyadi" --dry-run
```

Add `--cleanup` only when you want the stack removed after bootstrapping (for example, during testing).

If you also want to delete Docker volumes, add `--destroy-volumes`. This is destructive and should only be used in local or disposable environments.

If you prefer the manual flow, the stack steps are still:

```bash
docker compose -f container/compose.yaml --env-file .env up -d --build
docker compose -f container/compose.yaml --env-file .env --profile migrate run --rm migrate
docker compose -f container/compose.yaml --env-file .env --profile init run --rm bucket-init
docker compose -f container/compose.yaml --env-file .env run --rm web bun prisma/create-admin.ts -- --email yagus.cahyadi@utdi.ac.id --name "Yagus Cahyadi"
```

## 4) Verify the deployment

Use these commands to check the stack:

```bash
docker compose -f container/compose.yaml --env-file .env ps
docker compose -f container/compose.yaml --env-file .env logs -f web
```

Open the app at the configured URL, then confirm:

- The login page loads
- Google sign-in redirects correctly
- The dashboard opens after login
- The storage and database services report healthy status

You can also access the S3 dashboard (RustFS console):

- URL: `http://localhost:9001` (or `http://<server-ip>:9001`)
- Username: `RUSTFS_ACCESS_KEY`
- Password: `RUSTFS_SECRET_KEY`

Quick access examples:

- Local: `http://localhost:9001`
- Production: `https://oia.utdi.ac.id:9001` (or your deployed server domain/IP)

Credential safety note:

- Treat `RUSTFS_ACCESS_KEY` and `RUSTFS_SECRET_KEY` as secrets.
- Never commit real credentials to Git.
- Avoid sharing credentials in chat, screenshots, or public docs.

## 5) Troubleshooting tips

- If Google login fails, double-check the redirect URI and `BETTER_AUTH_URL`.
- If the database connection fails, confirm `DATABASE_HOST=database` inside Docker.
- If uploads fail, confirm the RustFS bucket was created with the `bucket-init` profile.
- If port `3000` is busy, set `WEB_PORT` in `.env` and restart Compose.

## Bootstrap notes

- `docker compose up` does **not** run `migrate` or `bucket-init` automatically.
- The bootstrap script is the recommended first-deploy path.
- Use the manual commands only when you need to step through each phase yourself.
- `--cleanup` removes containers; it does **not** remove volumes.
- `--destroy-volumes` is opt-in and deletes volumes too.
- The bootstrap script forces migration URLs to `database:3306` so Prisma migration does not fail when `.env` uses `localhost`.
