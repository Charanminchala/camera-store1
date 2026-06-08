#!/bin/bash
# CameraStore Quick Start (after first-time setup)
# Usage: ./run.sh

GREEN='\033[0;32m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

echo -e "${CYAN}${BOLD}📷 Starting CameraStore...${NC}"
echo ""
echo -e "${GREEN}  Frontend → http://localhost:3000${NC}"
echo -e "${GREEN}  Backend  → http://localhost:5000/api/health${NC}"
echo ""
echo -e "  Press ${BOLD}Ctrl+C${NC} to stop"
echo ""

# Start backend
(cd backend && npm run dev) &
BACK=$!

sleep 2

# Start frontend
(cd frontend && npm start) &
FRONT=$!

trap "kill $BACK $FRONT 2>/dev/null; exit 0" INT TERM
wait
