# Google Cloud Run Deployment Guide

## Quick Start

### Prerequisites
1. [Google Cloud account](https://cloud.google.com/) with billing enabled
2. [gcloud CLI installed](https://cloud.google.com/sdk/docs/install)
3. Docker installed and running

### One-Time Setup

```powershell
# Login to Google Cloud
gcloud auth login

# Create a new project (or use existing)
gcloud projects create sportspred-app --name="Sports Prediction"
gcloud config set project sportspred-app

# Enable billing (required for Cloud Run)
# Go to: https://console.cloud.google.com/billing
```

### Deploy

1. **Edit the deployment script** - Update `PROJECT_ID` in `deploy-cloudrun.bat`:
   ```batch
   set PROJECT_ID=your-actual-project-id
   set JWT_SECRET=your-secure-secret-key-here
   ```

2. **Run the deployment**:
   ```powershell
   .\deploy-cloudrun.bat
   ```

3. **Access your app** at the URL provided (e.g., `https://sportspred-xxxxx-uc.a.run.app`)

---

## Architecture

```
┌─────────────────────────────────────────────┐
│              Cloud Run Container            │
│  ┌─────────────────┐  ┌──────────────────┐  │
│  │     nginx       │  │  Spring Boot     │  │
│  │   (port 8081)   │──│   (port 8080)    │  │
│  │   Frontend +    │  │   Backend API    │  │
│  │   API Proxy     │  │                  │  │
│  └─────────────────┘  └──────────────────┘  │
│            │                   │            │
└────────────│───────────────────│────────────┘
             │                   │
             ▼                   ▼
      ┌──────────────────────────────────┐
      │    Cloud SQL (PostgreSQL)        │
      │    (Recommended for production)  │
      └──────────────────────────────────┘
```

---

## Using Cloud SQL (Recommended for Production)

The default deployment uses an in-memory approach where data is lost on restart. For production, use Cloud SQL:

### 1. Create Cloud SQL Instance

```powershell
# Create PostgreSQL instance (smallest tier)
gcloud sql instances create sportspred-db `
    --database-version=POSTGRES_14 `
    --tier=db-f1-micro `
    --region=us-central1 `
    --root-password=your-root-password

# Create database
gcloud sql databases create sportspred --instance=sportspred-db

# Create user
gcloud sql users create sportspred `
    --instance=sportspred-db `
    --password=your-db-password
```

### 2. Get Connection Info

```powershell
# Get instance connection name
gcloud sql instances describe sportspred-db --format="value(connectionName)"
# Output: your-project:us-central1:sportspred-db
```

### 3. Deploy with Cloud SQL

```powershell
# Get the connection name
$CONNECTION_NAME = gcloud sql instances describe sportspred-db --format="value(connectionName)"

# Deploy with Cloud SQL connection
gcloud run deploy sportspred `
    --image us-central1-docker.pkg.dev/YOUR_PROJECT/sportspred-repo/sportspred:latest `
    --platform managed `
    --region us-central1 `
    --port 8081 `
    --allow-unauthenticated `
    --memory 1Gi `
    --add-cloudsql-instances $CONNECTION_NAME `
    --set-env-vars "DATABASE_URL=jdbc:postgresql:///sportspred?cloudSqlInstance=$CONNECTION_NAME&socketFactory=com.google.cloud.sql.postgres.SocketFactory,DATABASE_USER=sportspred,DATABASE_PASSWORD=your-db-password,JWT_SECRET=your-jwt-secret,SPRING_PROFILES_ACTIVE=cloudrun"
```

---

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `JWT_SECRET` | Secret key for JWT tokens (min 256 bits) | Yes |
| `DATABASE_URL` | JDBC connection URL | For Cloud SQL |
| `DATABASE_USER` | Database username | For Cloud SQL |
| `DATABASE_PASSWORD` | Database password | For Cloud SQL |
| `SPRING_PROFILES_ACTIVE` | Set to `cloudrun` for Cloud SQL | For Cloud SQL |

---

## Useful Commands

```powershell
# View logs
gcloud run services logs read sportspred --region=us-central1

# Get service URL
gcloud run services describe sportspred --region=us-central1 --format="value(status.url)"

# Update environment variables
gcloud run services update sportspred --region=us-central1 --set-env-vars "KEY=value"

# Delete the service
gcloud run services delete sportspred --region=us-central1

# Delete Cloud SQL instance (if used)
gcloud sql instances delete sportspred-db
```

---

## Cost Estimate

| Resource | Approximate Cost |
|----------|------------------|
| Cloud Run (light usage) | ~$0-5/month (free tier available) |
| Cloud SQL (db-f1-micro) | ~$10-15/month |
| Artifact Registry | ~$0.10/GB/month |

**Free Tier**: Cloud Run offers 2 million requests/month free!

---

## Troubleshooting

### Container won't start
```powershell
# Check logs
gcloud run services logs read sportspred --region=us-central1 --limit=50
```

### Database connection issues
- Ensure Cloud SQL Admin API is enabled
- Check the connection name is correct
- Verify the service account has Cloud SQL Client role

### 403 Forbidden on API calls
- JWT token mismatch - log out and log back in
- Check `JWT_SECRET` is set correctly
