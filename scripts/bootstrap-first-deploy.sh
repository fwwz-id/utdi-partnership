#!/usr/bin/env bash

set -euo pipefail

COMPOSE_FILE="container/compose.yaml"
ENV_FILE=".env"
EMAIL=""
NAME=""
DRY_RUN=false
CLEANUP=false
DESTROY_VOLUMES=false
COMPOSE_CMD=()
DATABASE_USER=""
DATABASE_PASSWORD=""
DATABASE_NAME=""
DATABASE_HOST=""
DATABASE_PORT=""
DATABASE_ROOT_PASSWORD=""
SHADOW_DATABASE_NAME=""
MIGRATE_DATABASE_URL=""
MIGRATE_DIRECT_URL=""

usage() {
  cat <<'EOF'
Usage: bash scripts/bootstrap-first-deploy.sh --email <email> --name <name> [options]

Bootstrap the first production deployment with Docker Compose:
  1. Build and start the app stack
  2. Run Prisma migrations
  3. Initialize the RustFS bucket
  4. Create/promote the first admin user

Required:
  --email <email>   UTDI admin email (`@utdi.ac.id` or `@students.utdi.ac.id`)
  --name <name>     Admin display name

Options:
  --compose-file <path>  Compose file path (default: container/compose.yaml)
  --env-file <path>      Environment file path (default: .env)
  --dry-run              Print commands without executing them
  --cleanup              Stop and remove containers after bootstrapping
  --destroy-volumes      Also delete Docker volumes (dangerous; for local testing only)
  -h, --help             Show this help message
EOF
}

fail() {
  echo "Error: $1" >&2
  exit 1
}

validate_email() {
  local normalized_email="$1"
  local email_pattern='^[a-zA-Z0-9._%+-]+@(students\.)?utdi\.ac\.id$'

  [[ "$normalized_email" =~ $email_pattern ]] || fail "Email must use @utdi.ac.id or @students.utdi.ac.id"
}

run() {
  local description="$1"
  shift

  printf '\n==> %s\n' "$description"

  if [[ "$DRY_RUN" == true ]]; then
    printf '+ '
    printf '%q ' "$@"
    printf '\n'
    return 0
  fi

  "$@"
}

ensure_required_files() {
  [[ -f "$COMPOSE_FILE" ]] || fail "Compose file not found: $COMPOSE_FILE"
  [[ -f "$ENV_FILE" ]] || fail "Environment file not found: $ENV_FILE"
}

read_env_value() {
  local key="$1"
  local line=""

  line=$(grep -E "^${key}=" "$ENV_FILE" | tail -n 1 || true)
  [[ -n "$line" ]] || fail "Missing ${key} in ${ENV_FILE}"

  local value="${line#*=}"
  value="${value%\"}"
  value="${value#\"}"

  printf '%s' "$value"
}

prepare_migrate_urls() {
  DATABASE_USER="$(read_env_value DATABASE_USER)"
  DATABASE_PASSWORD="$(read_env_value DATABASE_PASSWORD)"
  DATABASE_NAME="$(read_env_value DATABASE_NAME)"
  DATABASE_HOST="$(read_env_value DATABASE_HOST)"
  DATABASE_PORT="$(read_env_value DATABASE_PORT)"
  DATABASE_ROOT_PASSWORD="$(read_env_value DATABASE_ROOT_PASSWORD)"
  local raw_database_url="$(read_env_value DATABASE_URL)"
  local raw_direct_url="$(read_env_value DIRECT_URL)"

  raw_database_url="${raw_database_url//\$\{DATABASE_USER\}/$DATABASE_USER}"
  raw_database_url="${raw_database_url//\$\{DATABASE_PASSWORD\}/$DATABASE_PASSWORD}"
  raw_database_url="${raw_database_url//\$\{DATABASE_HOST\}/$DATABASE_HOST}"
  raw_database_url="${raw_database_url//\$\{DATABASE_PORT\}/$DATABASE_PORT}"
  raw_database_url="${raw_database_url//\$\{DATABASE_NAME\}/$DATABASE_NAME}"

  raw_direct_url="${raw_direct_url//\$\{DATABASE_USER\}/$DATABASE_USER}"
  raw_direct_url="${raw_direct_url//\$\{DATABASE_PASSWORD\}/$DATABASE_PASSWORD}"
  raw_direct_url="${raw_direct_url//\$\{DATABASE_HOST\}/$DATABASE_HOST}"
  raw_direct_url="${raw_direct_url//\$\{DATABASE_PORT\}/$DATABASE_PORT}"
  raw_direct_url="${raw_direct_url//\$\{DATABASE_NAME\}/$DATABASE_NAME}"
  raw_direct_url="${raw_direct_url//\$\{DATABASE_ROOT_PASSWORD\}/$DATABASE_ROOT_PASSWORD}"

  MIGRATE_DATABASE_URL="${raw_database_url/@localhost:/@database:}"
  MIGRATE_DATABASE_URL="${MIGRATE_DATABASE_URL/@127.0.0.1:/@database:}"
  MIGRATE_DATABASE_URL="${MIGRATE_DATABASE_URL/@localhost\//@database\/}"
  MIGRATE_DATABASE_URL="${MIGRATE_DATABASE_URL/@127.0.0.1\//@database\/}"

  MIGRATE_DIRECT_URL="${raw_direct_url/@localhost:/@database:}"
  MIGRATE_DIRECT_URL="${MIGRATE_DIRECT_URL/@127.0.0.1:/@database:}"
  MIGRATE_DIRECT_URL="${MIGRATE_DIRECT_URL/@localhost\//@database\/}"
  MIGRATE_DIRECT_URL="${MIGRATE_DIRECT_URL/@127.0.0.1\//@database\/}"

  local direct_url_no_query="${MIGRATE_DIRECT_URL%%\?*}"
  SHADOW_DATABASE_NAME="${direct_url_no_query##*/}"
}

ensure_shadow_database() {
  run "Ensure Prisma shadow database exists" "${COMPOSE_CMD[@]}" exec -T database sh -c \
    "mariadb -uroot -p\"${DATABASE_ROOT_PASSWORD}\" -e \"CREATE DATABASE IF NOT EXISTS \\\`${SHADOW_DATABASE_NAME}\\\`; GRANT ALL PRIVILEGES ON \\\`${SHADOW_DATABASE_NAME}\\\`.* TO '${DATABASE_USER}'@'%'; FLUSH PRIVILEGES;\""
}

cleanup_stack() {
  if [[ "$DESTROY_VOLUMES" == true ]]; then
    run "Cleaning up Docker stack and volumes" "${COMPOSE_CMD[@]}" down -v --remove-orphans
  else
    run "Cleaning up Docker stack" "${COMPOSE_CMD[@]}" down --remove-orphans
  fi
}

if [[ $# -eq 0 ]]; then
  usage
  exit 1
fi

while [[ $# -gt 0 ]]; do
  case "$1" in
    --email)
      EMAIL="${2:-}"
      shift 2
      ;;
    --name)
      NAME="${2:-}"
      shift 2
      ;;
    --compose-file)
      COMPOSE_FILE="${2:-}"
      shift 2
      ;;
    --env-file)
      ENV_FILE="${2:-}"
      shift 2
      ;;
    --dry-run)
      DRY_RUN=true
      shift
      ;;
    --cleanup)
      CLEANUP=true
      shift
      ;;
    --destroy-volumes)
      DESTROY_VOLUMES=true
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      fail "Unknown argument: $1"
      ;;
  esac
done

[[ -n "$EMAIL" ]] || fail "Missing required argument: --email"
[[ -n "$NAME" ]] || fail "Missing required argument: --name"

validate_email "$EMAIL"
ensure_required_files
prepare_migrate_urls
COMPOSE_CMD=(docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE")

trap 'if [[ "$CLEANUP" == true && "$DRY_RUN" != true ]]; then cleanup_stack; fi' EXIT

run "Build and start the Docker stack" "${COMPOSE_CMD[@]}" up -d --build
run "Build migrate image (latest migration/admin scripts)" "${COMPOSE_CMD[@]}" --profile migrate build migrate
ensure_shadow_database
run "Run database migrations" "${COMPOSE_CMD[@]}" --profile migrate run --rm \
  -e "DATABASE_URL=$MIGRATE_DATABASE_URL" \
  -e "DIRECT_URL=$MIGRATE_DIRECT_URL" \
  migrate
run "Initialize object storage bucket" "${COMPOSE_CMD[@]}" --profile init run --rm bucket-init
run "Create or promote the first admin user" "${COMPOSE_CMD[@]}" --profile migrate run --rm \
  -e "DATABASE_USER=$DATABASE_USER" \
  -e "DATABASE_PASSWORD=$DATABASE_PASSWORD" \
  -e "DATABASE_HOST=database" \
  -e "DATABASE_PORT=3306" \
  -e "DATABASE_NAME=$DATABASE_NAME" \
  -e "DATABASE_URL=$MIGRATE_DATABASE_URL" \
  -e "DIRECT_URL=$MIGRATE_DIRECT_URL" \
  -e "SKIP_ENV_VALIDATION=true" \
  migrate bun prisma/create-admin.ts -- --email "$EMAIL" --name "$NAME"

echo
echo "Bootstrap completed successfully."
echo "Open the app, verify login, and check the S3 dashboard if needed."
if [[ "$CLEANUP" == true ]]; then
  echo "Cleanup requested; the stack will be removed now."
  if [[ "$DESTROY_VOLUMES" == true ]]; then
    echo "Volume destruction requested; Docker volumes will also be removed."
  fi
fi
