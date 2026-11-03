## How to run

### Requirements

- Node.js `^22.18.0` or `>=24.12.0`
- npm

The client and the server are separate npm projects, so dependencies are installed in each folder.

### Server

```sh
cd server
npm install
npm run dev
```

`npm run dev` starts the API with auto-restart on file changes.

### Client

In a second terminal:

```sh
cd client
npm install
npm run dev
```

Open http://localhost:5173. In development, Vite proxies `/api` requests to the server, so the server must be running.

### Other client commands

| Command | What it does |
|---|---|
| `npm run build` | Production build into `client/dist` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint (with auto-fix) |
| `npm run format` | Format `src/` with Prettier |
