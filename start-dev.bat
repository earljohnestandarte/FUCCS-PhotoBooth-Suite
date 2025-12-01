@echo off
SETLOCAL
echo Starting FUCCS PhotoBooth dev runner (Windows)
if not exist node_modules (
  echo Installing dependencies...
  npm install
  if %ERRORLEVEL% NEQ 0 (
    echo Failed to install dependencies. Exiting.
    exit /b 1
  )
)

echo Running dev-runner.js
node dev-runner.js
ENDLOCAL
exit /b %ERRORLEVEL%
