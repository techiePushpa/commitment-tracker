# Cadence backend (Spring Boot 3.4 / Java 21)

## Run
1. Set env vars (or edit `src/main/resources/application.yml`):
   `NEON_JDBC_URL` (e.g. `jdbc:postgresql://ep-xxx.aws.neon.tech/neondb?sslmode=require`), `NEON_USERNAME`, `NEON_PASSWORD`,
   `JWT_SECRET` (>= 32 chars), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
2. In Google Cloud Console add the redirect URI `http://localhost:8080/login/oauth2/code/google`.
3. `mvn spring-boot:run` — tables are created automatically (`ddl-auto: update`).
4. Frontend Google button should link to `http://localhost:8080/oauth2/authorization/google`.

## Test
`mvn test` runs an end-to-end flow on in-memory H2 (no Neon needed).

## Notes
- Deleting a commitment is a soft delete so past history stays intact; `DELETE /api/records/clear` hard-resets everything.
- Streak: consecutive days with completion >= `app.streak-threshold-percent` (default 50).
- "Today" uses `app.timezone` (default Asia/Kolkata).
