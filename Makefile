# InstantLink Development Commands
# Usage: make <command>

.PHONY: help setup dev stop db-start db-stop db-reset logs clean

# Colors
GREEN  := \033[0;32m
YELLOW := \033[0;33m
NC     := \033[0m # No Color

help: ## Show this help
	@echo "$(GREEN)InstantLink Development Commands$(NC)"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(YELLOW)%-15s$(NC) %s\n", $$1, $$2}'

# ==================== Quick Start ====================

setup: ## First-time setup (install deps, setup DB)
	@echo "$(GREEN)Installing backend dependencies...$(NC)"
	cd backend && npm install
	@echo "$(GREEN)Installing frontend dependencies...$(NC)"
	cd frontend && npm install
	@echo "$(GREEN)Starting databases...$(NC)"
	docker-compose -f docker-compose.db.yml up -d
	@echo "$(GREEN)Waiting for PostgreSQL...$(NC)"
	sleep 5
	@echo "$(GREEN)Running database migrations...$(NC)"
	cd backend && npx prisma migrate dev --name init
	@echo "$(GREEN)Generating Prisma client...$(NC)"
	cd backend && npx prisma generate
	@echo ""
	@echo "$(GREEN)✅ Setup complete! Run 'make dev' to start.$(NC)"

dev: ## Start development servers (backend + frontend)
	@echo "$(GREEN)Starting databases if not running...$(NC)"
	docker-compose -f docker-compose.db.yml up -d
	@echo "$(GREEN)Starting backend and frontend...$(NC)"
	@echo "$(YELLOW)Backend: http://localhost:5000$(NC)"
	@echo "$(YELLOW)Frontend: http://localhost:5173$(NC)"
	@echo ""
	npx concurrently \
		--names "API,WEB" \
		--prefix-colors "blue,magenta" \
		"cd backend && npm run dev" \
		"cd frontend && npm run dev"

# ==================== Database ====================

db-start: ## Start PostgreSQL and Redis containers
	docker-compose -f docker-compose.db.yml up -d
	@echo "$(GREEN)Databases started!$(NC)"
	@echo "  PostgreSQL: localhost:5432"
	@echo "  Redis: localhost:6379"
	@echo "  Redis UI: http://localhost:8081"

db-stop: ## Stop database containers
	docker-compose -f docker-compose.db.yml down
	@echo "$(GREEN)Databases stopped.$(NC)"

db-reset: ## Reset database (delete all data and re-migrate)
	@echo "$(YELLOW)⚠️  This will delete all data! Press Ctrl+C to cancel...$(NC)"
	@sleep 3
	docker-compose -f docker-compose.db.yml down -v
	docker-compose -f docker-compose.db.yml up -d
	sleep 5
	cd backend && npx prisma migrate dev --name init
	@echo "$(GREEN)Database reset complete.$(NC)"

db-studio: ## Open Prisma Studio (database GUI)
	cd backend && npx prisma studio

# ==================== Docker (Full Stack) ====================

docker-up: ## Start everything in Docker (full stack)
	docker-compose up -d --build
	@echo "$(GREEN)All services started!$(NC)"
	@echo "  Frontend: http://localhost:5173"
	@echo "  Backend: http://localhost:5000"

docker-down: ## Stop all Docker containers
	docker-compose down

docker-logs: ## Show Docker logs
	docker-compose logs -f

# ==================== Utilities ====================

logs: ## Show backend logs
	cd backend && npm run dev 2>&1 | npx pino-pretty

clean: ## Clean up node_modules and docker volumes
	rm -rf backend/node_modules frontend/node_modules
	docker-compose -f docker-compose.db.yml down -v
	docker-compose down -v
	@echo "$(GREEN)Cleaned up!$(NC)"

test: ## Run tests
	cd backend && npm test

lint: ## Run linter
	cd backend && npm run lint
	cd frontend && npm run lint

# ==================== Production ====================

build: ## Build for production
	cd frontend && npm run build
	@echo "$(GREEN)Frontend built to frontend/dist/$(NC)"

migrate-prod: ## Run production migrations
	cd backend && npx prisma migrate deploy
