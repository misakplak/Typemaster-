# ⌨ TypeMaster

A full typing game suite with admin panel and real backend.

---

## Project Structure

```
typemaster/
├── src/
│   ├── App.jsx          ← Typing games (7 games, EN/CS)
│   ├── AdminApp.jsx     ← Admin panel + login
│   └── main.jsx         ← Entry point (routes / vs /admin)
├── server/
│   ├── index.js         ← Express + SQLite API
│   ├── package.json     ← Server dependencies
│   ├── .env             ← JWT secret (keep private!)
│   └── typemaster.db    ← Auto-created on first run
├── index.html
├── package.json         ← Frontend dependencies
└── vite.config.js
```

---

## Setup (first time)

### 1. Install frontend dependencies
```bash
npm install
```

### 2. Install backend dependencies
```bash
cd server
npm install
cd ..
```

---

## Running

Open **two terminals**:

### Terminal 1 — Backend
```bash
cd server
npm run dev
```
→ API running at http://localhost:3001

### Terminal 2 — Frontend
```bash
npm run dev
```
→ App running at http://localhost:5173

---

## URLs

| Page        | URL                              |
|-------------|----------------------------------|
| Typing games | http://localhost:5173            |
| Admin panel  | http://localhost:5173/admin      |
| API health   | http://localhost:3001/api/health |

---

## Default Login

| Field    | Value                     |
|----------|---------------------------|
| Username | `admin`                   |
| Password | `admin123`                |

Change this after first login!

---

## WiFi Access

Anyone on the same network can visit:
- `http://YOUR_IP:5173`       ← games
- `http://YOUR_IP:5173/admin` ← admin panel

Find your IP:
- **Windows:** `ipconfig` → IPv4 Address
- **Mac/Linux:** `ifconfig` or `ip addr`

---

## API Endpoints

### Auth
| Method | Path                    | Description          |
|--------|-------------------------|----------------------|
| POST   | /api/auth/register      | Register new user    |
| POST   | /api/auth/login         | Login                |
| GET    | /api/auth/me            | Get current user     |
| POST   | /api/auth/logout        | Logout               |

### User (authenticated)
| Method | Path                    | Description          |
|--------|-------------------------|----------------------|
| PATCH  | /api/users/me           | Update profile       |
| PATCH  | /api/users/me/password  | Change password      |
| PATCH  | /api/users/me/settings  | Update preferences   |
| PATCH  | /api/users/me/stats     | Save game stats      |

### Admin only
| Method | Path                        | Description          |
|--------|-----------------------------|----------------------|
| GET    | /api/admin/users            | List all users       |
| POST   | /api/admin/users            | Create user          |
| PATCH  | /api/admin/users/:id        | Edit user            |
| PATCH  | /api/admin/users/:id/password | Reset password     |
| DELETE | /api/admin/users/:id        | Delete user          |
| GET    | /api/admin/logs             | Activity log         |
| DELETE | /api/admin/logs             | Clear log            |
| GET    | /api/admin/settings         | Get app settings     |
| PATCH  | /api/admin/settings         | Save app settings    |
# typemaster
# typemaster
# typemaster
# typemaster
