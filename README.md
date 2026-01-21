# Database-Driven Localization App

A small full-stack example application that demonstrates **database-driven localization (i18n)** using **FastAPI** and **React**.
Instead of bundling translations into the frontend build, **all locales, keys, and translations are stored in the database and managed through an admin UI**.

This repository is intended as:

- a learning project
- a reference implementation
- a starting point for custom localization tooling

<img src="./docs/i18n_admin_panel.png" width="800" />

## What This App Does

- Stores **locales** (e.g. `en_US`, `de_DE`) in the database
- Stores **translation keys** (e.g. `home.title`)
- Stores **translations per locale**
- Exposes:
  - a **public API** to read translations
  - an **admin API + UI** to manage them
- Loads translations at runtime in the frontend
- Allows switching languages without rebuilding the frontend

<img src="./docs/i18n_home_page.png" width="800" />

## What This App Is _Not_

This is **not**:

- a drop-in replacement for `react-i18next`
- a full CMS
- a production-ready localization platform
- optimized for very high-traffic public websites

It is intentionally simple and explicit.

---

## Why Database-Driven Localization?

**Pros**

- Languages can be added without redeploying the frontend
- Translations can be edited by non-developers
- Admin UI uses the same translation system as the public UI
- Good fit for internal tools, dashboards, admin panels, SaaS back offices

**Cons**

- Requires an API call to load translations
- Not ideal for static sites or marketing pages
- Needs caching if used at scale

This project shows the **tradeoffs**, not just the happy path.

---

## Tech Stack

### Backend

- FastAPI
- SQLAlchemy
- Alembic for DB migrations
- SQLite (but you can easily use PostgreSQL or MSSQL)
- python-dotenv

### Frontend

- React (Vite)
- TypeScript
- Mantine UI
- React Router

No external i18n libraries are used.

---

## Features

- Create / delete locales
- Activate / deactivate locales
- Set a default locale
- Create / delete translation keys
- Edit translations per locale
- Paginated & searchable admin UI
- Public language switcher
- Fallback to default locale when missing

---

## Environment Variables

### Backend (`.env`)

`DATABASE_URL=sqlite:///./app.db`

### Frontend (`.env`)

`VITE_API_BASE_URL=http://localhost:8000`

## Running the App

### Backend

```
cd backend
python -m venv venv
source .venv/bin/activate
or
& venv/Scripts/Activate.ps1 if you are on Windows

pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

Runs at:
`http://localhost:8000`

---

### Frontend

```
cd frontend
npm install
npm run dev`
```

Runs at:
`http://localhost:5173`

---

## Who This Is For

- Developers curious about **runtime-loaded translations**
- Teams building internal tools or admin panels
- Anyone wanting a concrete example of backend-managed i18n

---

## License

MIT
