@echo off
title LucyBuild Launcher
echo ===================================================
echo             LUCYBUILD SYSTEM LAUNCHER
echo ===================================================
echo.

:: Check Node.js installation
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js was not detected on this system!
    echo Please install Node.js from https://nodejs.org to run LucyBuild.
    echo.
    pause
    exit /b 1
)

:: Check dependencies
if not exist "node_modules\" (
    echo [SETUP] Installing npm package dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Installation failed! Check internet connection.
        pause
        exit /b 1
    )
)

:: Check build compilation
if not exist "dist\server.cjs" (
    echo [SETUP] Building production bundle assets...
    call npm run build
    if %errorlevel% neq 0 (
        echo [ERROR] Build compilation failed!
        pause
        exit /b 1
    )
)

echo.
echo [SUCCESS] Environment checks passed!
echo [INFO] Launching interface at http://localhost:3000
echo [INFO] Press Ctrl+C in this console window to terminate the application.
echo.

:: Launch browser after 2 seconds
timeout /t 2 /nobreak >nul
start http://localhost:3000

:: Run the Express backend server
node dist/server.cjs
