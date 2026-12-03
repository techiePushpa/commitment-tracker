# ✨ Cadence — Build Consistency. Master Your Time.

<p align="center">
  <strong>A Daily Commitment & Time-Blocked Improvement Tracker</strong>
</p>

<p align="center">
  <a href="https://commitment-tracker-steel.vercel.app/">
    🌐 <strong>LIVE DEMO — EXPLORE CADENCE</strong>
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-2026-blue?logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-Frontend-blue?logo=typescript" />
  <img src="https://img.shields.io/badge/Spring%20Boot-Backend-6DB33F?logo=springboot" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql" />
  <img src="https://img.shields.io/badge/Java-21-orange?logo=openjdk" />
  <img src="https://img.shields.io/badge/Deployment-Vercel%20%7C%20Render-black" />
</p>

---

## 📌 About Cadence

**Cadence** is a personal productivity and commitment-tracking application designed to help people build consistency, manage their daily commitments, and improve themselves through disciplined action.

Instead of relying on motivation alone, Cadence encourages users to turn their intentions into structured daily actions and track their progress over time.

The philosophy behind Cadence is simple:

> Small actions, repeated consistently, create extraordinary results.

Whether you're studying, learning new skills, working on personal goals, or developing better habits, Cadence helps you stay accountable.

## 🌟 Key Features

- **Daily Commitment Tracking** — Create and manage personal commitments.
- **Progress Monitoring** — Track completed and missed commitments.
- **Daily Performance History** — Review your consistency and progress over time.
- **Dashboard** — View your productivity and commitment performance.
- **Secure Authentication** — Register and log in with email and password.
- **Google OAuth 2.0** — Sign in using your Google account.
- **JWT-Based Security** — Secure authenticated API requests.
- **Persistent Database** — Store user and commitment data using PostgreSQL.
- **Time-Aware Tracking** — Designed around daily schedules and consistency.

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Java 21, Spring Boot |
| Database | Neon PostgreSQL |
| Authentication | Spring Security, JWT, Google OAuth 2.0 |
| API | REST APIs |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## 🏗️ System Architecture

```text
             USER
               |
               v
       REACT + TYPESCRIPT
          (Vercel)
               |
               | REST API
               v
        SPRING BOOT API
            (Render)
               |
       +-------+-------+
       |               |
       v               v
  SPRING SECURITY   BUSINESS LOGIC
   JWT + OAuth       & SERVICES
       |               |
       +-------+-------+
               |
               v
       NEON POSTGRESQL
          DATABASE
```

## 🚀 Live Deployment

| Component | Deployment |
|---|---|
| Live Application | [Open Cadence](https://commitment-tracker-steel.vercel.app/) |
| Backend Service | [Render Backend](https://commitment-tracker.onrender.com) |
| Source Code | [GitHub Repository](https://github.com/techiePushpa/commitment-tracker) |

**Try it here:** https://commitment-tracker-steel.vercel.app/

## 💻 Run Locally

Follow these steps to run Cadence on your machine.

### Prerequisites

Make sure you have installed:

- Java 21
- Maven
- Node.js and npm
- Git
- A PostgreSQL database (or a Neon PostgreSQL account)

### 1. Clone the Repository

```bash
git clone https://github.com/techiePushpa/commitment-tracker.git
cd commitment-tracker
```

### 2. Configure the Backend

Navigate to the backend folder:

```bash
cd backend
```

Create a `.env` file inside the `backend` directory:

```env
NEON_JDBC_URL=your_postgresql_jdbc_url
NEON_USERNAME=your_database_username
NEON_PASSWORD=your_database_password

JWT_SECRET=your_secure_jwt_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

FRONTEND_URL=http://localhost:5173
APP_TIMEZONE=Asia/Kolkata
```

Replace the example values with your own credentials. Never commit your `.env` file.

Start the backend:

```bash
mvn spring-boot:run
```

Backend runs at:

```text
http://localhost:8080
```

### 3. Configure the Frontend

Open a new terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_CADENCE_API_URL=http://localhost:8080
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

### 4. Open the Application

Visit:

```text
http://localhost:5173
```

You're ready to use Cadence locally!

## 🔐 Security

Cadence uses security mechanisms to protect application resources:

- Password hashing with BCrypt.
- JWT-based authentication.
- Spring Security authorization rules.
- Google OAuth 2.0 authentication.
- Environment variables for sensitive configuration.
- Protected endpoints for authenticated users.

**Important:** Never expose database credentials, JWT secrets, or OAuth client secrets in your source code or public repository.

## 📁 Project Structure

```text
commitment-tracker/
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/tracker/backend/
│   │       │       ├── config/
│   │       │       ├── controller/
│   │       │       ├── security/
│   │       │       ├── service/
│   │       │       └── ...
│   │       └── resources/
│   │           └── application.yml
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── docs/
│
└── README.md
```

## 🔮 Future Improvements

Some ideas for future development:

- Advanced productivity analytics and visual reports.
- Weekly and monthly performance insights.
- Smart reminders and notifications.
- Calendar integration.
- AI-powered productivity recommendations.
- Personalized goal-setting and habit insights.

## 🎯 Project Objective

Cadence was developed to explore and apply full-stack software engineering concepts, including:

- Building a modern frontend with React and TypeScript.
- Developing RESTful APIs using Spring Boot.
- Implementing authentication and authorization.
- Integrating a PostgreSQL database.
- Deploying a full-stack application to cloud platforms.
- Managing source code and project development using Git and GitHub.

## 👩‍💻 Developer

**Pushpa Bhandari**

Computer Science & Engineering Student | Full-Stack Developer | AI/ML Enthusiast

- GitHub: [@techiePushpa](https://github.com/techiePushpa)
- LinkedIn: [Pushpa Bhandari](https://linkedin.com/in/pushpa-bhandari-b5b0273a8)
- Portfolio: [Visit Portfolio](https://pushpabhandari.vercel.app/)

---

<p align="center">
  <strong>Consistency is not about being perfect every day. It's about showing up every day.</strong>
</p>

<p align="center">
  ⭐ If you find Cadence interesting, consider giving this repository a star!
</p>
