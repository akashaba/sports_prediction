@echo off
echo ===========================================
echo   Sports Prediction App - Combined Build
echo ===========================================
echo.

echo Building combined Docker image...
docker build -f Dockerfile.combined -t sportspred-combined:latest .

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Build failed!
    pause
    exit /b 1
)

echo.
echo ===========================================
echo   Build Successful!
echo ===========================================
echo.
echo To run the application:
echo   docker run -d -p 3000:80 --name sportspred sportspred-combined:latest
echo.
echo Or use docker-compose:
echo   docker-compose -f docker-compose.combined.yml up -d
echo.
echo Access the app at: http://localhost:3000
echo.
pause
