# Sports Prediction Game

A full-stack web application for predicting sports match results and competing with friends in leagues.

## Features

- **User Authentication**: Register and login with JWT-based authentication
- **League Management**: Create or join leagues using 6-character codes
- **Match Predictions**: Predict scores for upcoming fixtures
- **Scoring System**:
  - 5 points for exact score prediction
  - 3 points for correct outcome (win/draw/loss)
  - 0 points for incorrect outcome
- **Standings**: Track your performance against league members
- **Admin Panel**: Manage matchdays, fixtures, and results

## Tech Stack

### Backend
- **Java 17** with **Spring Boot 3.2.0**
- **Spring Security** with JWT authentication
- **Spring Data JPA** for database access
- **H2 Database** (development)
- **PostgreSQL** (production)
- **Maven** for dependency management

### Frontend
- **React 18** with **TypeScript**
- **Vite** as build tool
- **React Router** for navigation
- **React Query** for state management and API caching
- **Axios** for HTTP requests

## Project Structure

```
sports-pred/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/sportspred/
│   │   │   │   ├── config/           # Configuration classes
│   │   │   │   ├── controller/       # REST controllers
│   │   │   │   ├── dto/              # Data transfer objects
│   │   │   │   ├── entity/           # JPA entities
│   │   │   │   ├── exception/        # Exception handling
│   │   │   │   ├── repository/       # JPA repositories
│   │   │   │   ├── security/         # JWT and security
│   │   │   │   └── service/          # Business logic
│   │   │   └── resources/
│   │   │       ├── application.properties
│   │   │       ├── application-dev.properties
│   │   │       └── application-prod.properties
│   │   └── test/                     # Unit tests
│   └── pom.xml
│
└── frontend/
    ├── src/
    │   ├── api/                      # API client functions
    │   ├── components/               # Reusable components
    │   ├── context/                  # React context (Auth)
    │   ├── pages/                    # Page components
    │   ├── styles/                   # CSS styles
    │   ├── types/                    # TypeScript types
    │   ├── App.tsx                   # Main app component
    │   └── main.tsx                  # Entry point
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts
```

## Getting Started

### Prerequisites
- Java 17 or higher
- Node.js 18 or higher
- Maven 3.8+ (or use Maven wrapper)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Run the application (development mode with H2):
   ```bash
   ./mvnw spring-boot:run
   ```
   Or on Windows:
   ```bash
   mvnw.cmd spring-boot:run
   ```

3. The backend will start on `http://localhost:8080`

4. Access H2 Console (optional): `http://localhost:8080/h2-console`
   - JDBC URL: `jdbc:h2:mem:sportspred`
   - Username: `sa`
   - Password: (leave empty)

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. The frontend will start on `http://localhost:5173`

## Docker Deployment

The easiest way to run the entire application stack is with Docker Compose.

### Prerequisites
- Docker and Docker Compose installed

### Quick Start

1. Build and start all services:
   ```bash
   docker-compose up --build
   ```

2. Access the application:
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:3000/api (proxied through nginx)
   - **Backend Direct**: http://localhost:8080 (for debugging)

3. Default login credentials:
   - **Super Admin**: `superadmin` / `super123`
   - **Admin**: `admin` / `admin123`
   - **Test User**: `testuser` / `test123`

### Docker Services

| Service    | Port | Description                           |
|------------|------|---------------------------------------|
| frontend   | 3000 | Nginx serving React app + API proxy  |
| backend    | 8080 | Spring Boot REST API                  |
| postgres   | 5432 | PostgreSQL database                   |

### Docker Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Stop and remove volumes (reset database)
docker-compose down -v

# Rebuild after code changes
docker-compose up --build
```

## Default Credentials

The application seeds default data including:

**Admin User:**
- Username: `admin`
- Password: `admin123`

**Test User:**
- Username: `testuser`
- Password: `test123`

**Seeded Data:**
- Sport: Soccer
- Divisions: English Premier League (EPL), Championship
- Teams: 20 teams per division

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Leagues
- `GET /api/leagues` - Get user's leagues
- `POST /api/leagues` - Create league
- `POST /api/leagues/join` - Join league by code
- `GET /api/leagues/{id}` - Get league details
- `GET /api/leagues/{id}/standings` - Get league standings

### Matchdays
- `GET /api/divisions/{divisionId}/matchdays` - Get matchdays for division
- `POST /api/admin/matchdays` - Create matchday (admin only)

### Fixtures
- `GET /api/matchdays/{matchdayId}/fixtures` - Get fixtures for matchday
- `POST /api/admin/fixtures` - Create fixture (admin only)
- `PUT /api/admin/fixtures/{id}/result` - Update result (admin only)

### Predictions
- `POST /api/predictions` - Submit/update prediction
- `GET /api/predictions/matchday/{matchdayId}/league/{leagueId}` - Get user predictions
- `GET /api/predictions/matchday/{matchdayId}/league/{leagueId}/all` - Get all predictions

## Running Tests

### Backend Tests
```bash
cd backend
./mvnw test
```

## Production Deployment

### Backend (PostgreSQL)

1. Set environment variables:
   ```bash
   export DATABASE_URL=jdbc:postgresql://localhost:5432/sportspred
   export DATABASE_USERNAME=postgres
   export DATABASE_PASSWORD=yourpassword
   ```

2. Build the application:
   ```bash
   ./mvnw clean package -DskipTests
   ```

3. Run with production profile:
   ```bash
   java -jar target/sports-prediction-backend-1.0.0.jar --spring.profiles.active=prod
   ```

### Frontend

1. Build for production:
   ```bash
   npm run build
   ```

2. The build output will be in the `dist` directory

## Development Notes

- Backend runs on port 8080
- Frontend runs on port 5173
- Vite proxy is configured to forward `/api` requests to backend
- JWT tokens expire after 24 hours
- All predictions must be submitted before matchday start time
- Predictions are locked once matchday begins
- Other league members can view predictions before results are posted

## Future Enhancements

- Full admin UI for matchday/fixture management
- Real-time updates using WebSockets
- User profiles and statistics
- Historical data and analytics
- Email notifications for deadlines
- Mobile responsive design improvements
- Additional sports and divisions
- Private/public league options

## License

This project is licensed under the MIT License.
