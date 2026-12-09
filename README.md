# CampusFix – Smart Campus Complaint Management System

React.js + Spring Boot REST API + PostgreSQL (Spring Data JPA / Hibernate) + Maven.

## Folder structure
```
campusfix/
├── database.sql                     # CREATE DATABASE campusfix;
├── backend/                         # Spring Boot (Java 17, Maven)
│   ├── pom.xml
│   └── src/main/
│       ├── resources/application.properties   # PostgreSQL + JWT config
│       └── java/com/campusfix/
│           ├── CampusFixApplication.java
│           ├── config/      SecurityConfig, DataSeeder
│           ├── security/    JwtUtil, JwtFilter
│           ├── model/       User, Complaint, Notification (JPA entities)
│           ├── repo/        UserRepo, ComplaintRepo, NotificationRepo
│           ├── service/     NotificationService
│           └── controller/  Auth, Complaint (student+staff), Admin, Dashboard
└── frontend/                        # React (Vite)
    ├── package.json, vite.config.js, index.html
    └── src/
        ├── main.jsx, App.jsx (layout + sidebar + routes), auth.jsx, api.js
        ├── components.jsx (badges, stepper, charts), styles.css
        └── pages/ Auth, Dashboard, Student, Admin, Staff, Notifications
```

## Windows setup

### 1. Install once
| Tool | Version | Check |
|------|---------|-------|
| JDK | 17 or 21 | `java -version` |
| Maven | 3.9+ | `mvn -version` |
| Node.js | 18+ | `node -v` |
| PostgreSQL | 14+ | remember the password of user `postgres` |

Make sure `JAVA_HOME` is set and Maven's `bin` folder is on `PATH`.

### 2. Create the database
Open **pgAdmin → Query Tool** (or SQL Shell `psql`) and run:
```sql
CREATE DATABASE campusfix;
```
Tables are created automatically by Hibernate on first start.

### 3. Configure the backend
Edit `backend/src/main/resources/application.properties` and set your PostgreSQL password:
```
spring.datasource.username=postgres
spring.datasource.password=YOUR_PASSWORD
```

### 4. Run the backend (Command Prompt #1)
```
cd campusfix\backend
mvn spring-boot:run
```
Wait for `Started CampusFixApplication` (API on http://localhost:8080).

### 5. Run the frontend (Command Prompt #2)
```
cd campusfix\frontend
npm install
npm run dev
```
Open **http://localhost:5173**.

## Login accounts
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@campusfix.com | admin123 |
| Staff | staff@campusfix.com | staff123 |
| Student | register on the Register page | – |

## Try the full flow
1. Register a student → **Submit Complaint** (with a photo) → **Track Complaints**.
2. Log in as admin → **Manage Complaints** → assign to a staff member.
3. Log in as staff → **Assigned Tasks** → Start Work → Mark Resolved (with a note).
4. Back as the student → rate the resolution. Admin → **Reports** shows analytics.

## REST API
| Method | Endpoint | Role |
|--------|----------|------|
| POST | /api/auth/register, /api/auth/login | public |
| POST/GET | /api/student/complaints | STUDENT |
| POST | /api/student/complaints/{id}/feedback | STUDENT |
| GET | /api/staff/complaints | STAFF |
| PUT | /api/staff/complaints/{id}/status | STAFF |
| GET | /api/admin/complaints, /api/admin/staff, /api/admin/reports | ADMIN |
| POST | /api/admin/staff | ADMIN |
| PUT | /api/admin/complaints/{id}/assign | ADMIN |
| GET | /api/dashboard/stats, /api/notifications | any logged-in user |
| PUT | /api/notifications/read | any logged-in user |

## Troubleshooting
- `password authentication failed` → fix the password in `application.properties`.
- `database "campusfix" does not exist` → run step 2.
- Port 8080 busy → change `server.port` and the proxy target in `frontend/vite.config.js`.
- Blank page / 401 after restarting backend → log out and log in again.
