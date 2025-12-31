@echo off
echo ===========================================
echo   Sports Prediction App - Run Combined
echo ===========================================
echo.

REM Stop and remove existing container if running
docker stop sportspred 2>nul
docker rm sportspred 2>nul

echo Starting the application...
docker run -d -p 3000:80 --name sportspred sportspred-combined:latest

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Failed to start container!
    echo.
    echo Try building first: build-combined.bat
    pause
    exit /b 1
)

echo.
echo ===========================================
echo   Application Started!
echo ===========================================
echo.
echo Access the app at: http://localhost:3000
echo.
echo View logs:
echo   docker logs -f sportspred
echo.
echo Stop the app:
echo   docker stop sportspred
echo.
pause
