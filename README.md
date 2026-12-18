# CloudOps Desk

## Running locally

Install dependencies in `server` and `client` with `npm install`. Configure the server using the names in `server/.env.example`: `MONGO_URI` and `JWT_SECRET` are required. Use a random JWT secret of at least 32 UTF-8 bytes; `JWT_EXPIRES_IN` defaults to `7d`, and `PORT` defaults to `5000`. The server validates configuration and connects to MongoDB before listening. Start it with `npm start` in `server`.

Run `npm run dev` in `client`. The client defaults to `http://localhost:5000/api`; set `VITE_API_URL` to override it.

## Verification

Run `npm test` in `server`, and `npm run lint` and `npm run build` in `client`. Integration tests require a `mongod` executable on PATH and permission to bind a loopback port. They start their own local MongoDB process with a newly created temporary data directory and never read the configured database URI. The process and its temporary directory are removed after the tests.
