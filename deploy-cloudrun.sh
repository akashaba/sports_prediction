#!/bin/bash
# ===========================================
# Deploy Sports Prediction App to Cloud Run
# ===========================================

set -e

# Configuration - UPDATE THESE VALUES
PROJECT_ID="your-gcp-project-id"
REGION="us-central1"
SERVICE_NAME="sportspred"
REPO_NAME="sportspred-repo"

# Database Configuration (for Cloud SQL)
# Leave empty if using embedded database (not recommended for production)
DATABASE_URL=""
DATABASE_USER=""
DATABASE_PASSWORD=""

# JWT Secret - CHANGE THIS IN PRODUCTION!
JWT_SECRET="your-super-secure-production-jwt-secret-key-min-256-bits"

# ===========================================
# Script starts here
# ===========================================

echo "=========================================="
echo "  Deploying to Google Cloud Run"
echo "=========================================="

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "Error: gcloud CLI is not installed"
    echo "Install from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Set project
echo "Setting project to: $PROJECT_ID"
gcloud config set project $PROJECT_ID

# Enable required APIs
echo "Enabling required APIs..."
gcloud services enable run.googleapis.com
gcloud services enable artifactregistry.googleapis.com

# Create Artifact Registry repository if it doesn't exist
echo "Creating Artifact Registry repository..."
gcloud artifacts repositories describe $REPO_NAME --location=$REGION 2>/dev/null || \
    gcloud artifacts repositories create $REPO_NAME \
        --repository-format=docker \
        --location=$REGION \
        --description="Sports Prediction App Docker images"

# Configure Docker authentication
echo "Configuring Docker authentication..."
gcloud auth configure-docker ${REGION}-docker.pkg.dev --quiet

# Build and tag the image
IMAGE_URI="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO_NAME}/${SERVICE_NAME}:latest"
echo "Building Docker image: $IMAGE_URI"
docker build -f Dockerfile.cloudrun -t $IMAGE_URI .

# Push the image
echo "Pushing image to Artifact Registry..."
docker push $IMAGE_URI

# Prepare environment variables
ENV_VARS="JWT_SECRET=${JWT_SECRET}"
if [ -n "$DATABASE_URL" ]; then
    ENV_VARS="${ENV_VARS},DATABASE_URL=${DATABASE_URL}"
    ENV_VARS="${ENV_VARS},DATABASE_USER=${DATABASE_USER}"
    ENV_VARS="${ENV_VARS},DATABASE_PASSWORD=${DATABASE_PASSWORD}"
    ENV_VARS="${ENV_VARS},SPRING_PROFILES_ACTIVE=cloudrun"
fi

# Deploy to Cloud Run
echo "Deploying to Cloud Run..."
gcloud run deploy $SERVICE_NAME \
    --image $IMAGE_URI \
    --platform managed \
    --region $REGION \
    --port 8081 \
    --allow-unauthenticated \
    --memory 1Gi \
    --cpu 1 \
    --min-instances 0 \
    --max-instances 3 \
    --concurrency 80 \
    --timeout 300 \
    --set-env-vars "$ENV_VARS"

# Get the service URL
SERVICE_URL=$(gcloud run services describe $SERVICE_NAME --region=$REGION --format='value(status.url)')

echo ""
echo "=========================================="
echo "  Deployment Complete!"
echo "=========================================="
echo ""
echo "Service URL: $SERVICE_URL"
echo ""
echo "Note: If using the embedded database, data will be lost"
echo "when the container restarts. For production, use Cloud SQL."
echo ""
