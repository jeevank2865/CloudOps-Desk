# CloudOps Desk

CloudOps Desk is a MERN stack cloud incident management application developed by Jeevan K for the Frigga Cloud Software Developer Internship Assessment. It provides a personal workspace for reporting, tracking and reviewing cloud service incidents.
## Live Deployment

CloudOps Desk is deployed using Vercel for the frontend,
Render for the backend, and MongoDB Atlas for the database.

| Resource | Link |
| --- | --- |
| Live Application | [Launch CloudOps Desk](https://cloud-ops-desk-virid.vercel.app/) |
| Backend API | [API Health Check](https://cloudops-desk-api-i1lo.onrender.com/api/health) |
| GitHub Repository | [Source Code](https://github.com/jeevank2865/CloudOps-Desk) |
| Code0 Documentation | [Development Activities](docs/code0-usage.md) |
| Testing Documentation | [Testing Results](docs/testing.md) |
| Application Screenshots | [View Screenshots](docs/screenshots) |


### Deployment Architecture

```mermaid
flowchart LR
    U[User Browser] --> V[Vercel - React Frontend]
    V -->|REST API and JWT| R[Render - Express Backend]
    R --> M[(MongoDB Atlas)]

```
```markdown
### Deployment Configuration

| Component | Platform |
| --- | --- |
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Version Control | GitHub |

### Deployment Note

The backend is hosted on Render's free tier. The initial
API request may take longer if the service has been inactive.

Please allow the backend to start before attempting to
register or log in.

The API health endpoint confirms API responsiveness,
not ongoing database connectivity.
```
## Problem statement

Cloud incidents need consistent records of affected services, severity, status and resolution. Scattered notes make it harder to find an incident, understand its progress and see the overall workload.

## Proposed solution

CloudOps Desk combines an authenticated React interface with an Express API and MongoDB persistence. Users manage their own incident records and view a dashboard of incident counts and distributions.

## Key features

- Registration, login, protected routes and a read-only profile.
- Create, view, edit and delete incidents, with resolution notes and resolution timestamps.
- Search by title or service; filter by severity and status; sort by creation date.
- Dashboard counts, critical unresolved count, severity and status charts, and recent incidents.
- User ownership checks on incident access and statistics.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Axios, Tailwind CSS, Recharts, Lucide React |
| Backend | Node.js, Express, Mongoose, express-validator |
| Database | MongoDB, including MongoDB Atlas |
| Security | JWT, bcryptjs, Helmet, express-rate-limit |
| Verification | Node.js test runner, Supertest, ESLint, Vite build |

## System architecture

```mermaid
flowchart LR
    Browser[Browser: React and Vite] -->|JSON API and Bearer JWT| API[Node.js and Express API]
    API -->|Mongoose| DB[(MongoDB / Atlas)]
    API --> Auth[JWT authentication and validation]
    Auth --> API
```

## Application workflow

```mermaid
flowchart TD
    A[Register or log in] --> B[Receive JWT and user]
    B --> C[Open protected dashboard]
    C --> D[Create or find an incident]
    D --> E[View, update, resolve or delete]
    E --> F[Dashboard reflects owned incidents]
    C --> G[Log out and remove local token]
```

## Project folder structure

```text
cloudops-desk/
├── client/                 # React frontend, Vite configuration
│   ├── public/
│   └── src/                # Pages, components, context, API and styles
├── server/                 # Express API
│   ├── config/             # MongoDB connection
│   ├── controllers/        # Authentication and incident handlers
│   ├── middleware/         # Authentication, validation and errors
│   ├── models/             # Mongoose schemas
│   ├── routes/
│   ├── tests/
│   └── validators/
├── docs/                   # Testing and Code0 documentation
└── README.md
```

## Prerequisites

- Node.js and npm compatible with the installed Vite and dependency versions; use a current supported Node.js LTS release.
- MongoDB Atlas access or a local MongoDB server.
- For integration tests, a local `mongod` executable on `PATH` and permission to bind a loopback port. The tests create and remove a temporary database directory; they do not use the configured Atlas database.

## Installation and configuration

From the repository root:

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` locally. Never commit credentials or share the file.

| Server variable | Purpose |
| --- | --- |
| `MONGO_URI` | Required MongoDB connection URI beginning with `mongodb://` or `mongodb+srv://`. |
| `JWT_SECRET` | Required signing secret of at least 32 UTF-8 bytes; use a strong random value. |
| `JWT_EXPIRES_IN` | JWT lifetime; defaults to `7d`. |
| `PORT` | Server port, 1–65535; defaults to `5000`. |

The server validates configuration and connects to MongoDB before listening. Generate and store secrets securely. Do not put server secrets in Vite variables: values prefixed with `VITE_` are exposed to browser code.

In another terminal:

```bash
cd client
npm install
cp .env.example .env
```

Set `VITE_API_URL=http://localhost:5000/api` in `client/.env`, or use the same built-in default. Change it to the deployed API base URL when needed.

### MongoDB Atlas setup

1. Create an Atlas project and cluster, then create a database user with suitable permissions.
2. Configure Atlas network access to allow the machine connecting to the cluster. Use a narrowly scoped address where practical.
3. Copy the driver connection string from Atlas, substitute the database user credentials and database name, and place it in `server/.env` as `MONGO_URI`. URL-encode special characters in credentials as needed.
4. Keep the URI private. Start the backend and verify that startup succeeds before using the application.

### Run the application

In `server/`:

```bash
npm run dev
# or: npm start
```

In `client/`:

```bash
npm run dev
```

Open the local URL printed by Vite. The API defaults to port 5000. `GET http://localhost:5000/api/health` returns a JSON `status` of `ok` when the API responds; the endpoint itself does not perform a database health check.

## API endpoints

Base URL: `http://localhost:5000/api`. Protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | No | API status, service name and timestamp |
| POST | `/auth/register` | No | Register with `name`, `email`, `password`; return user and token |
| POST | `/auth/login` | No | Authenticate with `email`, `password`; return user and token |
| GET | `/auth/me` | Yes | Return current user |
| GET | `/incidents` | Yes | List owned incidents; optional `search`, `severity`, `status`, `sort=asc\|desc` |
| POST | `/incidents` | Yes | Create an incident with `title`, `description`, `service`, `environment`, `severity` |
| GET | `/incidents/stats` | Yes | Return owned incident counts and severity distribution |
| GET | `/incidents/:id` | Yes | Get an owned incident |
| PATCH | `/incidents/:id` | Yes | Update permitted incident fields |
| DELETE | `/incidents/:id` | Yes | Delete an owned incident; returns 204 |

Environments are `Development`, `Testing`, `Production`; severities are `Low`, `Medium`, `High`, `Critical`; statuses are `Open`, `In Progress`, `Resolved`. Updates may include `title`, `description`, `service`, `environment`, `severity`, `status` and `resolutionNotes`. A resolved status sets `resolvedAt`; moving away from it clears the timestamp.

## Authentication and authorization

Registration or login returns a signed JWT. The frontend stores it in `localStorage` as `cloudops_token`, attaches it to API requests, and verifies an existing session through `/auth/me`. A 401 from a protected request clears the token; a network failure during session verification offers a retry. Logging out removes the local token. The server verifies the JWT, loads the user and scopes incident queries and statistics to that user's ID. Other users' incidents return 404 on individual access.

Tokens in `localStorage` are accessible to JavaScript and can be stolen through cross-site scripting. Logout does not revoke an already issued JWT on the server; it remains valid until expiry. Consider an appropriately protected HttpOnly cookie and a server-side revocation or session strategy for production.

## Security measures

Passwords are hashed with bcrypt (cost 12), omitted from user JSON, and limited to 72 UTF-8 bytes. Authentication endpoints are rate-limited to 20 requests per 15 minutes per client under the default limiter configuration. Helmet supplies security headers; input validation, escaped search regexes, creation/update field allowlists, owner-scoped queries, generic server errors and startup configuration checks reduce common risks. CORS currently uses its permissive default and should be restricted for deployment. These measures do not replace a security review.

## Testing

```bash
cd server
npm test
```

```bash
cd client
npm run lint
npm run build
```

The reported latest backend run had **12 tests passed, 0 failed, 0 skipped** in **4411.156042 ms**. Frontend ESLint passed and the production build passed in **391 ms**. These are supplied prior results, not a claim that manual checks were completed. See [docs/testing.md](docs/testing.md) for coverage, prerequisites and limitations.

## Performance improvements

Dashboard and incident routes are lazy-loaded. The reported main JavaScript bundle decreased from **787.34 kB** to **339.08 kB**; the dashboard and incidents chunks were **441.61 kB** and **10.03 kB**, respectively. These are build artifact sizes from the reported builds, not measured network transfer or runtime performance. Incident indexes support owner and common sort/filter patterns.

## Application Screenshots

### Login
![Login](docs/screenshots/login.png)

### Registration
![Registration](docs/screenshots/register.png)

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Incident Management
![Incidents](docs/screenshots/incidents.png)

### Create Incident
![Create Incident](docs/screenshots/create-incident.png)


### Edit Incident
![Edit Incident](docs/screenshots/edit-incident.png)


### Automated Test Results
![Backend Tests](docs/screenshots/backend-tests.png)

### Code0 Security Review
![Code0 Review](docs/screenshots/code0-review.png)

## Known limitations

- Incident listing has no pagination: all matching records are returned, and the dashboard fetches the full list even though it displays five recent items. Large datasets increase database, network and browser costs. Statistics also accumulate severity values before counting them.
- JWT storage in `localStorage` and lack of server-side logout/revocation have the security limitations described above.
- The application isolates individual users; it does not implement shared teams or role-based access control.
- The health endpoint reports API responsiveness, not ongoing database connectivity. Production CORS restrictions and deployment hardening remain necessary.
- Automated tests require a local `mongod`; browser end-to-end and load testing are not included.

## Future enhancements

Add server-side pagination and bounded dashboard queries, more scalable aggregation, team collaboration and roles, stronger session management, browser end-to-end tests, and production monitoring and deployment controls.

## Code0 usage

Code0 assisted with initial backend setup, authentication and incident API development, and a read-only security review. The developer independently verified results and used direct Codex CLI for subsequent security recommendations because of a Code0 workspace recognition issue. See [docs/code0-usage.md](docs/code0-usage.md) for the activity record and distinction between tools.

## Developer

**Jeevan K** — CloudOps Desk, Frigga Cloud Software Developer Internship Assessment.
