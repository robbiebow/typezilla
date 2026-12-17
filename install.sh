#!/usr/bin/env bash
# install.sh — set up a typezilla development environment
set -euo pipefail

# ── helpers ────────────────────────────────────────────────────────────────────

RED='\033[0;31m'; YELLOW='\033[1;33m'; GREEN='\033[0;32m'; BOLD='\033[1m'; RESET='\033[0m'

info()    { echo -e "${BOLD}[typezilla]${RESET} $*"; }
success() { echo -e "${GREEN}✔${RESET}  $*"; }
warn()    { echo -e "${YELLOW}⚠${RESET}  $*"; }
die()     { echo -e "${RED}✖${RESET}  $*" >&2; exit 1; }

prompt() {
  # prompt <var-name> <label> <default>
  local var="$1" label="$2" default="$3"
  read -r -p "  $label [$default]: " input
  printf -v "$var" '%s' "${input:-$default}"
}

# ── prerequisites ──────────────────────────────────────────────────────────────

info "Checking prerequisites…"

if ! command -v node &>/dev/null; then
  die "Node.js is not installed. Install Node.js 22+ from https://nodejs.org and re-run this script."
fi

NODE_MAJOR=$(node --version | sed 's/v\([0-9]*\).*/\1/')
if [[ "$NODE_MAJOR" -lt 22 ]]; then
  die "Node.js 22+ is required (found $(node --version)). Upgrade from https://nodejs.org."
fi
success "Node.js $(node --version)"

if ! command -v corepack &>/dev/null; then
  die "corepack is not available. Run 'npm install -g corepack' and re-run this script."
fi

corepack enable 2>/dev/null || true

if ! corepack pnpm --version &>/dev/null; then
  info "Activating pnpm via corepack…"
  corepack prepare pnpm@12 --activate
fi
success "pnpm $(corepack pnpm --version)"

# ── environment files ──────────────────────────────────────────────────────────

echo
info "Configuring environment variables…"

# Root .env ────────────────────────────────────────────────────────────────────
if [[ -f .env ]]; then
  warn ".env already exists — skipping (delete it to reconfigure)."
else
  echo
  echo "  Enter the MySQL connection details."
  echo "  Press Enter to accept the default value shown in brackets."
  echo

  prompt DB_HOST     "Database host"     "localhost"
  prompt DB_PORT     "Database port"     "3307"
  prompt DB_NAME     "Database name"     "bugzilla"
  prompt DB_USER     "Database user"     "bugzilla"
  prompt DB_PASS     "Database password" "bugzilla"

  DATABASE_URL="mysql://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}"

  cat > .env <<EOF
DATABASE_URL=${DATABASE_URL}
EOF
  success "Created .env"
fi

# apps/web/.env ────────────────────────────────────────────────────────────────
if [[ -f apps/web/.env ]]; then
  warn "apps/web/.env already exists — skipping (delete it to reconfigure)."
else
  echo
  echo "  Enter the web app configuration."
  echo

  prompt API_URL     "API URL (server address)" "http://localhost:3000"
  # Capture first: under pipefail, tr is killed by SIGPIPE when head exits.
  DEFAULT_SECRET=$(set +o pipefail; LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom 2>/dev/null | head -c 32) || true
  [[ -n "$DEFAULT_SECRET" ]] || DEFAULT_SECRET="change-me-please"
  prompt AUTH_SECRET "Auth secret (random string)" "$DEFAULT_SECRET"

  cat > apps/web/.env <<EOF
API_URL=${API_URL}
AUTH_SECRET=${AUTH_SECRET}
EOF
  success "Created apps/web/.env"
fi

# ── dependencies ───────────────────────────────────────────────────────────────

echo
info "Installing dependencies…"
corepack pnpm install
success "Dependencies installed."

info "Generating the Prisma client…"
corepack pnpm --filter @typezilla/server exec prisma generate
success "Prisma client generated."

# ── load DATABASE_URL from root .env into the environment ────────────────────
# Prisma runs from apps/server/ and does not walk up to the repo root, so we
# export the variable explicitly here before any prisma/seed commands.
if [[ -f .env ]]; then
  # Parse line by line: values may contain spaces or `$`, so never eval/expand them.
  while IFS= read -r line || [[ -n "$line" ]]; do
    [[ "$line" =~ ^[[:space:]]*([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]] || continue
    key="${BASH_REMATCH[1]}"
    value="${BASH_REMATCH[2]}"
    if [[ "$value" =~ ^\"(.*)\"$ || "$value" =~ ^\'(.*)\'$ ]]; then value="${BASH_REMATCH[1]}"; fi
    export "$key=$value"
  done < .env
fi

# ── database ───────────────────────────────────────────────────────────────────

echo
info "Database setup"
echo
echo "  Choose how to run MySQL:"
echo "  [1] Docker Compose (recommended — starts MySQL, mailpit, and the server)"
echo "  [2] Manual         (use your own MySQL instance)"
echo
read -r -p "  Choice [1]: " DB_CHOICE
DB_CHOICE="${DB_CHOICE:-1}"

if [[ "$DB_CHOICE" == "1" ]]; then
  if ! command -v docker &>/dev/null; then
    die "Docker is not installed. Install it from https://docs.docker.com/get-docker/ or choose option 2."
  fi

  info "Starting Docker Compose services…"
  docker compose up -d --wait mysql mailpit
  success "MySQL and mailpit are running."

  info "Running database migrations…"
  corepack pnpm --filter @typezilla/server exec prisma migrate deploy
  success "Migrations applied."

  info "Seeding the database…"
  corepack pnpm --filter @typezilla/server seed
  success "Database seeded."

  echo
  echo -e "${GREEN}${BOLD}Setup complete!${RESET}"
  echo
  echo "  MySQL and mailpit are already running via Docker Compose."
  echo "  Start the server and web UI in separate terminals:"
  echo
  echo "    corepack pnpm --filter @typezilla/server exec tsx src/server.ts   # API → http://localhost:3000"
  echo "    corepack pnpm --filter @typezilla/web dev               # Web → http://localhost:3100"
  echo
  echo
  echo "  Service URLs:"
  echo "    Web UI:  http://localhost:3100"
  echo "    API:     http://localhost:3000"
  echo "    Mailpit: http://localhost:8026  (SMTP on localhost:1026)"

else
  warn "Manual mode: make sure your MySQL instance is running and the credentials in .env are correct."
  echo
  read -r -p "  Press Enter when MySQL is ready…"

  info "Running database migrations…"
  corepack pnpm --filter @typezilla/server exec prisma migrate deploy
  success "Migrations applied."

  info "Seeding the database…"
  corepack pnpm --filter @typezilla/server seed
  success "Database seeded."

  echo
  echo -e "${GREEN}${BOLD}Setup complete!${RESET}"
  echo
  echo "  Start the server:"
  echo
  echo "    corepack pnpm --filter @typezilla/server exec tsx src/server.ts"
  echo
  echo "  Start the web UI:"
  echo
  echo "    corepack pnpm --filter @typezilla/web dev"
fi

echo
info "Run tests:"
echo
echo "  Unit tests:        corepack pnpm test"
echo "  Integration tests: corepack pnpm test:integration"
echo "  End-to-end tests:  corepack pnpm e2e"
echo
