@echo off
setlocal
set ELECTRON_RUN_AS_NODE=
cd /d "%~dp0"
if not exist "runtime\electron.exe" goto setup
if not exist "runtime\ready.txt" goto setup
start "" "runtime\electron.exe" "%~dp0app"
exit /b 0
:setup
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "app\setup.ps1"
if errorlevel 1 pause
exit /b 0
