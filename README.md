# ClearTrace

ClearTrace is a documentation-generation tool that analyzes low-code application exports (starting with Appian) and produces human-readable documentation.

## Project Structure
This GitHub repo contains both parts of the project:

```
cleartrace/
  backend/    ← Express + TypeScript + Prisma API
  frontend/   ← Next.js + React + Tailwind UI
```

## How to Run

### Backend
```
cd backend
npm install
npm run dev
```
Runs on: **http://localhost:4000**

### Frontend
```
cd frontend
npm install
npm run dev
```
Runs on: **http://localhost:3000**

## Environment Variables

### backend/.env
```
DATABASE_URL="file:./dev.db"
```

### frontend/.env.local
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

## Features
- Upload Appian export ZIP files  
- Parse XML automatically  
- Store objects in database  
- Generate documentation  
- Dashboard UI  
- Document viewer UI  

## Tech Stack
- **Backend:** Node.js, Express, TypeScript, Prisma, SQLite  
- **Frontend:** Next.js 14, React, TailwindCSS  
