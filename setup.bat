@echo off
echo ========================================
echo   ReviewAI - Project Setup
echo ========================================

echo.
echo [1/4] Setting up backend...
cd backend
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
echo Backend ready!

echo.
echo [2/4] Setting up frontend...
cd ..\frontend
npm install
echo Frontend ready!

echo.
echo ========================================
echo   SETUP COMPLETE!
echo ========================================
echo.
echo Next steps:
echo 1. Edit backend\.env and add your GROQ_API_KEY
echo 2. Run: start_backend.bat
echo 3. Run: start_frontend.bat
echo ========================================
cd ..
