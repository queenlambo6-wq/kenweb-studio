@echo off
setlocal EnableDelayedExpansion
title Beni Web Builder - Windows Desktop Installer

echo ============================================================
echo   BENI WEB BUILDER - Windows Desktop Installer
echo ============================================================
echo.

set "APP_URL=https://kenweb-studio.vercel.app"
set "INSTALLER_DIR=%~dp0"
set "PROJECT_DIR=%INSTALLER_DIR%.."

:: Detect Microsoft Edge or Google Chrome for standalone App Window mode
set "BROWSER_EXE="
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    set "BROWSER_EXE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
) else if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    set "BROWSER_EXE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
) else if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    set "BROWSER_EXE=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
) else if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    set "BROWSER_EXE=%LocalAppData%\Google\Chrome\Application\chrome.exe"
)

echo [1/3] Creating Desktop shortcut for Beni Web Builder...
if defined BROWSER_EXE (
    powershell -NoProfile -ExecutionPolicy Bypass -Command ^
      "$ws = New-Object -ComObject WScript.Shell; " ^
      "$desktop = [Environment]::GetFolderPath('Desktop'); " ^
      "$sc = $ws.CreateShortcut((Join-Path $desktop 'Beni Web Builder.lnk')); " ^
      "$sc.TargetPath = '%BROWSER_EXE%'; " ^
      "$sc.Arguments = '--app=%APP_URL%'; " ^
      "$sc.Description = 'Launch Beni Web Builder Desktop App'; " ^
      "$sc.IconLocation = '%BROWSER_EXE%,0'; " ^
      "$sc.Save()"
) else (
    powershell -NoProfile -ExecutionPolicy Bypass -Command ^
      "$ws = New-Object -ComObject WScript.Shell; " ^
      "$desktop = [Environment]::GetFolderPath('Desktop'); " ^
      "$sc = $ws.CreateShortcut((Join-Path $desktop 'Beni Web Builder.lnk')); " ^
      "$sc.TargetPath = '%APP_URL%'; " ^
      "$sc.Description = 'Launch Beni Web Builder'; " ^
      "$sc.Save()"
)

echo [2/3] Creating Start Menu shortcut...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ws = New-Object -ComObject WScript.Shell; " ^
  "$startMenu = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Beni Web Builder'; " ^
  "New-Item -ItemType Directory -Force -Path $startMenu | Out-Null; " ^
  "$sc = $ws.CreateShortcut((Join-Path $startMenu 'Beni Web Builder.lnk')); " ^
  "$sc.TargetPath = if ('%BROWSER_EXE%' -ne '') { '%BROWSER_EXE%' } else { '%APP_URL%' }; " ^
  "if ('%BROWSER_EXE%' -ne '') { $sc.Arguments = '--app=%APP_URL%' }; " ^
  "$sc.Description = 'Beni Web Builder Visual Website Builder'; " ^
  "$sc.Save()"

echo [3/3] Creating Offline Mode Desktop shortcut...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ws = New-Object -ComObject WScript.Shell; " ^
  "$desktop = [Environment]::GetFolderPath('Desktop'); " ^
  "$sc = $ws.CreateShortcut((Join-Path $desktop 'Beni Web Builder (Offline).lnk')); " ^
  "$sc.TargetPath = '%INSTALLER_DIR%Launch-Beni-Offline.bat'; " ^
  "$sc.WorkingDirectory = '%PROJECT_DIR%'; " ^
  "$sc.Description = 'Launch Beni Web Builder locally offline'; " ^
  "$sc.Save()"

echo.
echo ============================================================
echo   Installation complete!
echo   - Desktop shortcut: "Beni Web Builder"
echo   - Desktop offline shortcut: "Beni Web Builder (Offline)"
echo   - Start Menu: Programs ^> Beni Web Builder
echo ============================================================
echo.
set /p LAUNCH="Launch Beni Web Builder now? (Y/N): "
if /I "%LAUNCH%"=="Y" (
    if defined BROWSER_EXE (
        start "" "%BROWSER_EXE%" --app=%APP_URL%
    ) else (
        start "" "%APP_URL%"
    )
)
endlocal
