@echo off
setlocal
title Beni Web Builder - Offline Studio Launcher
cd /d "%~dp0.."

echo Starting Beni Web Builder Backend (port 3001)...
start "Beni Backend" /min cmd /c "node server/index.js"

echo Starting Beni Web Builder Frontend (port 4173)...
start "Beni Frontend" /min cmd /c "npx vite preview --port 4173 --host 127.0.0.1"

timeout /t 2 /nobreak >nul

set "LOCAL_URL=http://127.0.0.1:4173"
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app=%LOCAL_URL%
) else if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --app=%LOCAL_URL%
) else if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app=%LOCAL_URL%
) else (
    start "" "%LOCAL_URL%"
)
endlocal
