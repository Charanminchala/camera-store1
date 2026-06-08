#!/bin/bash

# ============================================
#  CameraStore - One-Click Setup Script
#  Run: chmod +x setup.sh && ./setup.sh
# ============================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

print_banner() {
  echo ""
  echo -e "${CYAN}${BOLD}"
  echo "  ██████╗ █████╗ ███╗   ███╗███████╗██████╗  █████╗"
  echo " ██╔════╝██╔══██╗████╗ ████║██╔════╝██╔══██╗██╔══██╗"
  echo " ██║     ███████║██╔████╔██║█████╗  ██████╔╝███████║"
  echo " ██║     ██╔══██║██║╚██╔╝██║██╔══╝  ██╔══██╗██╔══██║"
  echo " ╚██████╗██║  ██║██║ ╚═╝ ██║███████╗██║  ██║██║  ██║"
  echo "  ╚═════╝╚═╝  ╚═╝╚═╝     ╚═╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝"
  echo ""
  echo "         STORE — E-Commerce Setup Script"
  echo -e "${NC}"
}

check_node() {
  if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ from https://nodejs.org${NC}"
    exit 1
  fi
  NODE_VER=$(node -v | cut -d'.' -f1 | sed 's/v//')
  if [ "$NODE_VER" -lt 16 ]; then
    echo -e "${RED}❌ Node.js 16+ is required. Current: $(node -v)${NC}"
    exit 1
  fi
  echo -e "${GREEN}✓ Node.js $(node -v) detected${NC}"
}

check_mongo() {
  if command -v mongod &> /dev/null; then
    echo -e "${GREEN}✓ MongoDB detected${NC}"
  else
    echo -e "${YELLOW}⚠ MongoDB not found locally. You can use MongoDB Atlas (cloud) instead.${NC}"
    echo -e "${YELLOW}  Update MONGO_URI in backend/.env with your Atlas connection string.${NC}"
  fi
}

setup_backend() {
  echo ""
  echo -e "${CYAN}${BOLD}[1/4] Setting up Backend...${NC}"
  cd backend

  # Create .env if not exists
  if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ Created backend/.env from template${NC}"
    echo -e "${YELLOW}  ⚠ Please edit backend/.env and set your MONGO_URI and JWT_SECRET${NC}"
  else
    echo -e "${GREEN}✓ backend/.env already exists${NC}"
  fi

  echo -e "${CYAN}  Installing backend dependencies...${NC}"
  npm install
  echo -e "${GREEN}✓ Backend dependencies installed${NC}"
  cd ..
}

setup_frontend() {
  echo ""
  echo -e "${CYAN}${BOLD}[2/4] Setting up Frontend...${NC}"
  cd frontend

  if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ Created frontend/.env from template${NC}"
  fi

  echo -e "${CYAN}  Installing frontend dependencies (this may take a minute)...${NC}"
  npm install
  echo -e "${GREEN}✓ Frontend dependencies installed${NC}"
  cd ..
}

seed_database() {
  echo ""
  echo -e "${CYAN}${BOLD}[3/4] Seeding Database with Sample Data...${NC}"
  cd backend
  echo -e "${CYAN}  Running database seeder...${NC}"
  if npm run seed; then
    echo -e "${GREEN}✓ Database seeded with 15 products and demo accounts${NC}"
    echo -e "${GREEN}  Admin: admin@camerastore.com / admin123${NC}"
    echo -e "${GREEN}  User:  user@camerastore.com / user123${NC}"
  else
    echo -e "${YELLOW}⚠ Seeding failed. Check your MONGO_URI in backend/.env${NC}"
  fi
  cd ..
}

start_servers() {
  echo ""
  echo -e "${CYAN}${BOLD}[4/4] Starting Development Servers...${NC}"
  echo ""
  echo -e "${GREEN}${BOLD}┌─────────────────────────────────────────┐${NC}"
  echo -e "${GREEN}${BOLD}│  🚀 CameraStore is starting!             │${NC}"
  echo -e "${GREEN}${BOLD}│                                          │${NC}"
  echo -e "${GREEN}${BOLD}│  Frontend: http://localhost:3000         │${NC}"
  echo -e "${GREEN}${BOLD}│  Backend:  http://localhost:5000/api     │${NC}"
  echo -e "${GREEN}${BOLD}│                                          │${NC}"
  echo -e "${GREEN}${BOLD}│  Press Ctrl+C to stop servers            │${NC}"
  echo -e "${GREEN}${BOLD}└─────────────────────────────────────────┘${NC}"
  echo ""

  # Start backend in background
  cd backend && npm run dev &
  BACKEND_PID=$!
  cd ..

  # Wait for backend to start
  sleep 3

  # Start frontend
  cd frontend && npm start &
  FRONTEND_PID=$!
  cd ..

  # Handle shutdown
  trap "echo ''; echo 'Shutting down...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT TERM

  wait
}

# ---- Main ----
print_banner
echo -e "${BOLD}Checking prerequisites...${NC}"
check_node
check_mongo

setup_backend
setup_frontend
seed_database
start_servers
