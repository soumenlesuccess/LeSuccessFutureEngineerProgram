## Production Setup

1. Copy environment file:
```
cp .env.example .env
```

2. Set required variables in `.env`:
- `JWT_SECRET`
- `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`
- `FRONTEND_URL`
- Optional: `ADMIN_USER`, `ADMIN_PASS` for env-based admin login

3. Install and start:
```
npm ci
npm run start
```

4. Seed courses (optional):
```
npm run seed:courses
```

The server serves certificates under `/certificates` and uploads under `/uploads`.

