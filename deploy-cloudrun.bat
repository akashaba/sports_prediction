@echo off
REM ===========================================
REM Deploy Sports Prediction App to Cloud Run
REM ===========================================

REM Configuration - UPDATE THESE VALUES
set PROJECT_ID=sportspred-482800
set REGION=us-central1
set SERVICE_NAME=sportspred
set REPO_NAME=sportspred-repo

REM Cloud SQL Configuration
set CLOUD_SQL_INSTANCE=sportspred-482800:us-central1:sportspred-db
set DATABASE_USER=sportspred
set DATABASE_PASSWORD=SportsPredUser2025!

REM JWT Secret - CHANGE THIS IN PRODUCTION!
set JWT_SECRET=your-super--super-super-secure-production-jwt-secret-key-min-256-bits

REM Set gcloud path (adjust if installed elsewhere)
set "GCLOUD_PATH=%LOCALAPPDATA%\Google\Cloud SDK\google-cloud-sdk\bin"

echo ==========================================
echo   Deploying to Google Cloud Run
echo ==========================================
echo.

REM Check if gcloud is installed
if exist "%GCLOUD_PATH%\gcloud.cmd" (
    set "PATH=%GCLOUD_PATH%;%PATH%"
    echo Found gcloud at: %GCLOUD_PATH%
) else (
    where gcloud >nul 2>&1
    if %ERRORLEVEL% NEQ 0 (
        echo Error: gcloud CLI is not installed
        echo Install from: https://cloud.google.com/sdk/docs/install
        pause
        exit /b 1
    )
)

REM Set project
echo Setting project to: %PROJECT_ID%
call gcloud config set project %PROJECT_ID%

REM Enable required APIs
echo Enabling required APIs...
call gcloud services enable run.googleapis.com
call gcloud services enable artifactregistry.googleapis.com

REM Create Artifact Registry repository
echo Creating Artifact Registry repository...
call gcloud artifacts repositories describe %REPO_NAME% --location=%REGION% 2>nul || (
    call gcloud artifacts repositories create %REPO_NAME% ^
        --repository-format=docker ^
        --location=%REGION% ^
        --description="Sports Prediction App Docker images"
)

REM Configure Docker authentication
echo Configuring Docker authentication...
call gcloud auth configure-docker %REGION%-docker.pkg.dev --quiet

REM Build and tag the image
set IMAGE_URI=%REGION%-docker.pkg.dev/%PROJECT_ID%/%REPO_NAME%/%SERVICE_NAME%:latest
echo Building Docker image: %IMAGE_URI%
docker build -f Dockerfile.cloudrun -t %IMAGE_URI% .

if %ERRORLEVEL% NEQ 0 (
    echo Error: Docker build failed
    pause
    exit /b 1
)

REM Push the image
echo Pushing image to Artifact Registry...
docker push %IMAGE_URI%

if %ERRORLEVEL% NEQ 0 (
    echo Error: Docker push failed
    pause
    exit /b 1
)

REM Deploy to Cloud Run
echo Deploying to Cloud Run with Cloud SQL...
call gcloud run deploy %SERVICE_NAME% ^
    --image %IMAGE_URI% ^
    --platform managed ^
    --region %REGION% ^
    --port 8081 ^
    --allow-unauthenticated ^
    --memory 2Gi ^
    --cpu 2 ^
    --min-instances 1 ^
    --max-instances 3 ^
    --concurrency 80 ^
    --timeout 300 ^
    --cpu-boost ^
    --add-cloudsql-instances %CLOUD_SQL_INSTANCE% ^
    --set-env-vars "JWT_SECRET=%JWT_SECRET%,SPRING_PROFILES_ACTIVE=cloudrun,DATABASE_USER=%DATABASE_USER%,DATABASE_PASSWORD=%DATABASE_PASSWORD%"

echo.
echo ==========================================
echo   Deployment Complete!
echo ==========================================
echo.
echo Run this to get your service URL:
echo   gcloud run services describe %SERVICE_NAME% --region=%REGION% --format="value(status.url)"
echo.
pause
