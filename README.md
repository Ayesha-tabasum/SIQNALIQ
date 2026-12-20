# 📶 SIGNALIQ

### Know where the internet actually works.

SIGNALIQ is a crowd-sourced **connectivity intelligence platform**. Users measure their real internet speed at a physical spot (library, hostel, cafeteria, lab), the platform scores that spot, and everyone can see on a live map where the connection is strong, where it is weak, and where to walk to get better internet.

> Built in 72 hours for a hackathon. Every number in the app comes from a real test on a real device. Nothing is pre-filled or faked.

---

## 📌 Table of Contents

- [The Problem](#-the-problem)
- [Our Solution](#-our-solution)
- [Key Features](#-key-features)
- [How the Score Works](#-how-the-score-works)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Security](#-security)
- [Known Limitations](#-known-limitations)
- [Roadmap](#-roadmap)
- [Team](#-team)

---

## 🎯 The Problem

On campuses, in hostels and in shared workspaces, internet quality changes from one corner to the next. Students and remote workers waste time moving around, restarting video calls and guessing which spot has a stable connection. Providers and administrators have no simple, location-level view of where coverage is weak.

## 💡 Our Solution

SIGNALIQ turns every connection test into shared knowledge:

1. **Measure**: run a speed test in the browser at your current spot.
2. **Score**: readings are converted into a single 0 to 100 connectivity score per location.
3. **Move**: open the map, compare spots and pick the stronger one.
4. **Improve**: admins see weak spots, user reports and trends so problem areas can be fixed.

---

## ✨ Key Features

| Feature | Description |
| --- | --- |
| **In-browser speed test** | Measures download, upload, ping, jitter and failed-request rate using Cloudflare's speed test servers. No app install needed. |
| **Live connectivity map** | Leaflet map with colour-coded markers: 🟢 Good, 🟡 Moderate, 🔴 Weak, ⚪ No data. |
| **Real places only** | Search any place (OpenStreetMap Nominatim), click the map, drag the pin, paste Google Maps coordinates, or use your device GPS. |
| **Nearest spot** | One click finds the closest saved spot to your current GPS position. |
| **Smart scoring** | Weighted score where recent readings count more than old ones, plus a reliability rating (High / Medium / Low). |
| **Compare two spots** | Side-by-side comparison with a clear verdict on which spot to choose. |
| **User reports** | Users rate a spot from 1 to 5 and leave a short comment. |
| **Admin dashboard** | Download trend chart (Chart.js), list of weak spots, recent reports and recent measurements. |
| **Accounts and roles** | Register and log in. The first account becomes the admin. Users can edit only the spots they added. |

---

## 🧮 How the Score Works

Each reading is scored from 0 to 100 using a weighted rule set:

| Metric | Weight | Worst (0 points) | Best (full points) |
| --- | :---: | :---: | :---: |
| Download (Mbps) | 35% | 0 | 50 |
| Upload (Mbps) | 20% | 0 | 20 |
| Ping (ms) | 25% | 200 | 20 |
| Jitter (ms) | 10% | 50 | 2 |
| Failed requests (%) | 10% | 10 | 0 |

**Time decay:** a reading's influence halves every 7 days, so the score reflects the connection as it is now, not months ago.

**Status:** `Good` (70 and above), `Moderate` (40 to 69), `Weak` (below 40).

**Reliability:** based on how many readings were taken in the last 7 days. `High` (5 or more), `Medium` (2 to 4), `Low` (fewer than 2).

---

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| **Backend** | Node.js, Express |
| **Database** | MongoDB (local or Atlas) |
| **Frontend** | HTML, CSS, modular vanilla JavaScript (no build step) |
| **Maps** | Leaflet with OpenStreetMap tiles |
| **Charts** | Chart.js |
| **Auth** | JSON Web Tokens in HTTP-only cookies, passwords hashed with bcrypt |
| **External services** | Cloudflare speed test (measurements), OpenStreetMap Nominatim (place search) |

---

## 🏗 Architecture

```
┌────────────────────────────┐        ┌───────────────────────────┐
│          Browser           │        │      Express Server       │
│                            │  REST  │                           │
│  Speed test  ──► Cloudflare│◄──────►│  /api/auth                │
│  Map (Leaflet)             │  JSON  │  /api/locations           │
│  Dashboard / Compare       │        │  /api/measurements        │
│  Admin charts (Chart.js)   │        │  /api/reports             │
└────────────────────────────┘        │  /api/admin               │
                                      │        │                  │
                                      │   scoring.js (rules)      │
                                      └────────┼──────────────────┘
                                               ▼
                                      ┌───────────────────┐
                                      │      MongoDB      │
                                      │ users · locations │
                                      │ measurements      │
                                      │ reports           │
                                      └───────────────────┘
```

---

## 📁 Project Structure

```
signaliq/
├── server/
│   ├── index.js            # Entry point: connects to MongoDB, starts the server
│   ├── app.js              # Express app, middleware, route mounting
│   ├── config.js           # Environment configuration
│   ├── db.js               # MongoDB connection and sequential ID helper
│   ├── auth.js             # JWT cookie sessions, auth and admin guards
│   ├── http.js             # Validation helpers and error handling
│   ├── scoring.js          # Connectivity scoring engine
│   └── routes/
│       ├── auth.js         # Register, login, logout, current user
│       ├── locations.js    # Spot CRUD with computed scores
│       ├── measurements.js # Save speed test results and user reports
│       └── admin.js        # Trends, reports and recent measurements
├── frontend/
│   ├── index.html          # Main app
│   ├── login.html
│   ├── register.html
│   ├── css/style.css
│   └── js/
│       ├── main.js         # App wiring and event handling
│       ├── speedtest.js    # Browser speed test
│       ├── map.js          # Leaflet map and pin handling
│       ├── location.js     # GPS, nearest spot, place search
│       ├── dashboard.js    # Best spot and spot cards
│       ├── compare.js      # Two-spot comparison
│       ├── admin.js        # Admin tables and chart
│       ├── auth.js · api.js · dom.js
├── start.bat               # One-click start on Windows
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 18 or newer
- MongoDB: either [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) connection string

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/signaliq.git
cd signaliq

# 2. Install dependencies
npm install

# 3. (Optional) Create a .env file, see "Environment Variables" below

# 4. Start the app
npm start
```

On Windows you can simply double-click `start.bat`.

Open **http://127.0.0.1:8000**, register an account (the first account becomes the **admin**) and log in.

### Using the app

1. **Add a spot:** search for a place, click the map or paste coordinates, name the spot and press *Add spot at pin*.
2. **Run a test:** stand at the spot, select it and press *Start test* (about 12 MB of data per run).
3. **Explore:** check the map colours, compare two spots and read the best-spot summary on the home section.
4. **Admin:** log in as the first account to see trends, weak spots and reports.

---

## 🔐 Environment Variables

Create a `.env` file in the project root. All values are optional.

| Variable | Default | Description |
| --- | --- | --- |
| `MONGO_URI` | `mongodb://127.0.0.1:27017` | MongoDB connection string (use Atlas URI for cloud) |
| `DB_NAME` | `signaliq` | Database name |
| `PORT` | `8000` | Server port |
| `JWT_SECRET` | auto-generated | Secret used to sign session tokens. Generated and saved to `.env` on first run if missing |
| `NODE_ENV` | none | Set to `production` to mark cookies as `secure` (HTTPS only) |

---

## 📡 API Reference

All `/api` routes except `/api/auth/*` require a logged-in session.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Log in |
| POST | `/api/auth/logout` | Public | Log out |
| GET | `/api/auth/me` | Public | Current user |
| GET | `/api/locations` | User | All spots with live scores |
| POST | `/api/locations` | User | Add a spot |
| PUT | `/api/locations/:id` | Owner or admin | Rename or move a spot |
| DELETE | `/api/locations/:id` | Owner or admin | Delete a spot and its data |
| POST | `/api/measurements` | User | Save a speed test result |
| POST | `/api/reports` | User | Submit a rating and comment |
| GET | `/api/admin` | Admin | Trends, reports and recent measurements |

---

## 🛡 Security

- Passwords hashed with **bcrypt** (12 rounds)
- Sessions use **JWT in HTTP-only, SameSite=Strict cookies**
- **Rate limiting** on register and login
- Input validation and range checks on every write
- JSON body size limit and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`)
- Role-based access: only the owner or an admin can modify a spot

---

## ⚠️ Known Limitations

We prefer to be upfront about what this prototype does and does not do:

- **Scoring is rule-based**, not a trained machine learning model.
- **"Failed requests %"** is an estimate based on failed ping requests, not true packet loss.
- The speed test uses **Cloudflare servers** and transfers about 12 MB per run, so results reflect the path to Cloudflare, not to every website.
- **GPS requires HTTPS or localhost.** For phone testing, deploy behind HTTPS.
- The app starts **empty by design**: scores appear only after real measurements are taken.
- The frontend is plain JavaScript, not a framework.

---

## 🗺 Roadmap

- Predictive insights: best time of day to use each spot, based on historical readings
- ML-based anomaly detection for sudden drops in connectivity
- Automatic alerts to admins when a spot turns Weak
- Heatmap layer and indoor floor-level mapping
- Progressive Web App for easy mobile testing
- CSV export for institutional reporting

---

## 👥 Team

| Name | Role |
| --- | --- |
| **Maniha** | Frontend |
| **Ayesha** | Backend |
| **Fiza** | Database |

---

## 🙏 Acknowledgements

[OpenStreetMap](https://www.openstreetmap.org) and Nominatim · [Leaflet](https://leafletjs.com) · [Chart.js](https://www.chartjs.org) · [Cloudflare Speed Test](https://speed.cloudflare.com)
