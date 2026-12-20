# SIGNALIQ (Node.js + Express + MongoDB)

## Run
1. Install Node.js LTS (nodejs.org) and MongoDB Community Server (or put an Atlas connection string in `.env`).
2. Windows: double-click `start.bat`. Mac/Linux: `npm install && npm start`.
3. Open http://127.0.0.1:8000, register (the first account becomes admin) and log in.

## Using it
Search a real place or add your GPS spot, stand there and press "Start test". All data is real: nothing is pre-filled.

## Folders
- `server/` Express API: `routes/` (auth, locations, measurements, admin), `scoring.js`, `db.js`
- `frontend/` pages and `js/` modules (plain JavaScript, no build step)

## Honest limits (tell the judges)
- Scoring is rule-based, not a trained AI model.
- "Failed requests %" is an estimate, not true packet loss.
- Speed test uses Cloudflare servers (about 12 MB per run). Place search uses OpenStreetMap Nominatim.
- GPS needs HTTPS or localhost, so for phones deploy behind HTTPS.
- Frontend is plain JavaScript, not React.
