#!/bin/bash

# InstantLink Quick Start Script
# Run with: chmod +x start.sh && ./start.sh

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo ""
echo -e "${BLUE}╔═══════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     ${GREEN}⚡ InstantLink Quick Start${BLUE}              ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════╝${NC}"
echo ""

# Check for Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed!${NC}"
    echo "Please install Docker Desktop from: https://docker.com/get-started"
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo -e "${RED}❌ Docker is not running!${NC}"
    echo "Please start Docker Desktop and try again."
    exit 1
fi

echo -e "${GREEN}✓${NC} Docker is running"

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed!${NC}"
    echo "Please install Node.js 18+ from: https://nodejs.org"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js version 18+ required (you have v$NODE_VERSION)${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} Node.js $(node -v) found"

# Step 1: Install dependencies
echo ""
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
npm install --silent
cd backend && npm install --silent && cd ..
cd frontend && npm install --silent && cd ..
echo -e "${GREEN}✓${NC} Dependencies installed"

# Step 2: Start databases
echo ""
echo -e "${YELLOW}🐳 Starting PostgreSQL & Redis...${NC}"
docker-compose -f docker-compose.db.yml up -d
echo -e "${GREEN}✓${NC} Databases starting..."

# Wait for PostgreSQL to be ready
echo -e "${YELLOW}⏳ Waiting for PostgreSQL to be ready...${NC}"
sleep 5

# Check if postgres is ready
for i in {1..30}; do
    if docker exec instantlink-db pg_isready -U instantlink &> /dev/null; then
        echo -e "${GREEN}✓${NC} PostgreSQL is ready"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${RED}❌ PostgreSQL failed to start${NC}"
        exit 1
    fi
    sleep 1
done

# Step 3: Run migrations
echo ""
echo -e "${YELLOW}🗄️  Running database migrations...${NC}"
cd backend
npx prisma migrate dev --name init --skip-generate 2>/dev/null || npx prisma migrate deploy
npx prisma generate
cd ..
echo -e "${GREEN}✓${NC} Database ready"

# Step 4: Create .env if not exists
if [ ! -f backend/.env ]; then
    echo ""
    echo -e "${YELLOW}📝 Creating .env file from template...${NC}"
    cp backend/.env.example backend/.env
    echo -e "${GREEN}✓${NC} Created backend/.env (update with your Meta credentials later)"
fi

# Done!
echo ""
echo -e "${GREEN}═══════════════════════════════════════════${NC}"
echo -e "${GREEN}✅ Setup complete!${NC}"
echo -e "${GREEN}═══════════════════════════════════════════${NC}"
echo ""
echo -e "Run the app with:"
echo -e "  ${BLUE}npm run dev${NC}"
echo ""
echo -e "Then open:"
echo -e "  ${YELLOW}Frontend:${NC}  http://localhost:5173"
echo -e "  ${YELLOW}Backend:${NC}   http://localhost:5000"
echo -e "  ${YELLOW}Redis UI:${NC}  http://localhost:8081"
echo ""
echo -e "${YELLOW}Note:${NC} Instagram features require Meta App credentials."
echo -e "Update ${BLUE}backend/.env${NC} with your META_APP_ID and META_APP_SECRET"
echo ""
