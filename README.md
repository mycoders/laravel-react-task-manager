# Laravel + React Task Manager

A small full-stack portfolio app: a Laravel 13 JSON API backed by SQLite and a React + TypeScript frontend. Create, complete, filter, and delete tasks.

## Requirements

- PHP 8.3+
- Composer
- Node.js 20.19+ or 22.12+

## Start the Laravel API

From the repository root:

```bash
composer install
cp .env.example .env
php artisan key:generate
mkdir -p database
touch database/database.sqlite
php artisan migrate
php artisan serve
```

The API runs at `http://127.0.0.1:8000/api`.

## Start the React app

In another terminal, from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). The frontend uses `VITE_API_URL` if set; otherwise it calls `http://127.0.0.1:8000/api`.

## API endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/{id}` | View a task |
| PUT/PATCH | `/api/tasks/{id}` | Update a task |
| DELETE | `/api/tasks/{id}` | Delete a task |

## Project structure

- `app/` — Laravel model and API controller
- `database/migrations/` — Tasks table schema
- `routes/api.php` — REST routes
- `frontend/` — React + TypeScript client

## License

MIT
