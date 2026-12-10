@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Install Node.js 24.12 or newer, then reopen this file.
 pause
 exit /b 1
)
start "" "http://127.0.0.1:4173/"
node server/local.mjs --demo
pause

