## Plan: Sports Prediction Game Application

Build a full-stack sports prediction application where users join leagues, predict match scores, and compete for points. The system supports multiple sports/divisions, with admins managing matchdays and results while users make predictions that are scored based on accuracy (5 points for exact score, 3 for correct outcome, 0 for wrong outcome).

### Steps

1. **Initialize project structure** - Create `backend/` folder with Spring Boot (Maven, Java 17+, dependencies: Spring Web, Security, Data JPA, H2, PostgreSQL, Validation, Lombok) and `frontend/` folder with Vite React (TypeScript recommended, dependencies: React Router, Axios, React Query)

2. **Build backend domain layer** - Create JPA entities in `backend/src/main/java/com/sportspred/entity/` for `Sport`, `Division`, `League`, `Team`, `User`, `Matchday`, `Fixture`, `Prediction`, and `LeagueStanding` with proper relationships (Sport→Division→Leagues/Teams/Matchdays, Matchday→Fixtures, Fixture→Predictions)

3. **Implement backend business logic** - Create repositories extending `JpaRepository`, build service layer with `ScoringService` (5pts exact score, 3pts correct outcome, 0pts wrong), `PredictionService` (deadline validation), `StandingsService` (calculate totals), and admin services for matchday/fixture management

4. **Build REST API with security** - Create controllers (`AuthController`, `LeagueController`, `MatchdayController`, `FixtureController`, `PredictionController`, `StandingsController`) with JWT authentication, role-based authorization (ADMIN vs USER), configure H2 for dev (`application-dev.properties`) and PostgreSQL for prod (`application-prod.properties`)

5. **Create frontend architecture** - Set up React Router with pages (`LoginPage`, `LeaguesPage`, `LeagueDetailPage`, `PredictionsPage`, `StandingsPage`, `AdminPage`), implement `AuthContext` with JWT storage, create API layer using Axios with interceptors, build reusable components (`FixtureCard`, `PredictionInput`, `StandingsTable`)

6. **Implement core user flows** - Build league creation/joining with 6-character code, matchday fixture display, prediction form with score inputs (validate non-negative integers, deadline checks), auto-calculate points when admin updates results, display standings table sorted by total points descending

### Further Considerations

1. **Testing priority** - Should we include comprehensive unit tests for `ScoringService` immediately, or implement core features first and add tests later? - include comprehensive unit tests for `ScoringService` immediately

2. **State management choice** - Use React Context API + React Query (simpler, recommended) vs Redux/Zustand (more complex but scalable)? React Query handles server state caching automatically. - Use React Context API + React Query

3. **Data seeding strategy** - Should we create a data initialization script to pre-populate Soccer sport, EPL/Championship divisions, and 20 teams per division, or let admins create everything manually? -  create a data initialization script to pre-populate Soccer sport, EPL/Championship divisions, and 20 teams per division, but also let the admins update as needed and delete or add.

4. **Prediction deadline enforcement** - Implement strict deadline based on `Matchday.startDate` (no late predictions) or allow grace period? Should locked predictions be visible to other league members before matchday ends? - Implement strict deadline based on `Matchday.startDate` (no late predictions). Locked predictions should be visible to other league members before matchday ends.
