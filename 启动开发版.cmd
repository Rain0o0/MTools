@echo off
setlocal
cd /d "%~dp0"
set "PYTHONUTF8=1"
set "PYTHONUNBUFFERED=1"
set "MTOOLS_DATA_DIR=%LOCALAPPDATA%\MTools"
set "MTOOLS_CREDENTIAL_VAULT_DATA_DIR=%CD%\.runtime\credential-vault-data"
set "MTOOLS_AUTHENTICATOR_DATA_DIR=%CD%\.runtime\user-data"
if not exist ".runtime" mkdir ".runtime"
echo Starting MTools development desktop...
echo Python runtime: %CD%\.runtime\python313
echo Log: %CD%\.runtime\desktop-launch.log
if not exist ".venv\Scripts\python.exe" goto missing
".venv\Scripts\python.exe" -u -m mtools desktop > ".runtime\desktop-launch.log" 2>&1
set "result=%errorlevel%"
if "%result%"=="0" exit /b 0
echo.
echo Startup failed. Log follows:
type ".runtime\desktop-launch.log"
pause
exit /b %result%
:missing
echo ERROR: .venv\Scripts\python.exe is missing.
pause
exit /b 2
