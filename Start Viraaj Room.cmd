@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Node.js 24 is required. See README.md for setup instructions.
  pause
  exit /b 1
)
echo Open http://127.0.0.1:7500/room in your browser. Press Ctrl+C to stop.
node dev/server.mjs
if errorlevel 1 pause
