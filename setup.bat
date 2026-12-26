@echo off
REM FitZone Gym - Next.js one-command setup (Windows)
REM Usage: double-click setup.bat  OR  run "setup.bat --dev" in terminal
cd /d "%~dp0"

echo ==^> Checking Node.js version...
where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js not found. Install Node.js 22.12+ ^(recommended: 24 LTS^) from https://nodejs.org
  pause
  exit /b 1
)
for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo     Node.js %NODE_VER% detected ^(needs v22.12+ / 24 LTS^)

echo ==^> Installing dependencies ^(npm install^)...
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo ERROR: npm install failed.
  pause
  exit /b 1
)

if /i "%1"=="--dev" (
  echo ==^> Starting dev server at http://localhost:3000 ...
  call npm run dev
  exit /b 0
)

echo ==^> Building production bundle ^(npm run build^)...
call npm run build
if errorlevel 1 (
  echo ERROR: build failed.
  pause
  exit /b 1
)

echo ==^> Starting production server at http://localhost:3000 ...
echo     Login: admin / admin123
call npm start
pause
