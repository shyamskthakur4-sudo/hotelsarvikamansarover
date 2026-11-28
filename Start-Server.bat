@echo off
title Hotel Sarvika Mansarovar - Local Web Server
echo ========================================================
echo   Launching Hotel Sarvika Mansarovar Local Server...
echo ========================================================
start "" "http://localhost:3000/"
"C:\Program Files\nodejs\node.exe" "%~dp0server.js"
pause
