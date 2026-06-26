#!/bin/bash
echo "========================================"
echo "  ReviewAI - Project Setup"
echo "========================================"

echo ""
echo "[1/2] Setting up backend..."
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
echo "Backend ready!"

echo ""
echo "[2/2] Setting up frontend..."
cd ../frontend
npm install
echo "Frontend ready!"

echo ""
echo "========================================"
echo "  SETUP COMPLETE!"
echo "========================================"
echo ""
echo "Next: Edit backend/.env and add GROQ_API_KEY"
cd ..
