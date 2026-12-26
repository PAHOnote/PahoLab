@echo off
setlocal
title PahoLab 설치
set ELECTRON_RUN_AS_NODE=
cd /d "%~dp0"
if not exist "files\app\setup.ps1" goto unzip
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "files\app\setup.ps1" -Elsewhere
if errorlevel 1 pause
exit /b 0
:unzip
echo.
echo   압축을 먼저 풀어 주세요.
echo.
echo   받은 압축 파일을 오른쪽 클릭하고 [압축 풀기]를 누른 다음,
echo   풀린 폴더 안에 있는 [설치하기]를 다시 두 번 클릭하면 돼요.
echo.
echo   (Please extract the zip file first, then run this again.)
echo.
pause
exit /b 1
