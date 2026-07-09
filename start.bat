@echo off
echo ========================================
echo Mental Health Chatbot - Quick Start
echo ========================================
echo.

echo Starting Backend Server...
start cmd /k "cd backend && python app.py"

timeout /t 5

echo Starting Frontend Server...
start cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo Servers are starting...
echo Backend: http://localhost:8002
echo Frontend: http://localhost:5176 (or next available port)
echo ========================================
echo.
echo Press any key to exit this window...
pause > nul
