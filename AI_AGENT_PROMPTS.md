# InstantLink - AI Agent Testing Prompts

## 🚀 Setup & Run Prompts

### Prompt 1: Initial Setup
```
I have an InstantLink project (Instagram DM automation). Help me set it up:

1. Check if Docker Desktop is running
2. Check Node.js version (need 18+)
3. Run `npm run setup` to install dependencies
4. Start databases with `npm run db:start`
5. Wait 5 seconds, then run `cd backend && npx prisma migrate dev --name init`
6. Generate Prisma client with `cd backend && npx prisma generate`
7. Copy backend/.env.example to backend/.env
8. Start the app with `npm run dev`

Show me the output at each step and tell me if anything fails.
```

### Prompt 2: Quick Start (If Docker is Ready)
```
Start the InstantLink development environment:
1. Run `docker-compose -f docker-compose.db.yml up -d`
2. Wait for PostgreSQL to be healthy
3. Run `cd backend && npx prisma migrate dev`
4. Run `npm run dev`
Tell me when the servers are ready and what URLs to open.
```

### Prompt 3: Check Everything is Working
```
Verify InstantLink is running correctly:
1. Check if PostgreSQL container is running: `docker ps | grep instantlink-db`
2. Check if Redis container is running: `docker ps | grep instantlink-redis`
3. Test backend health: `curl http://localhost:5000/api/health`
4. Check if frontend is accessible at http://localhost:5173
Report the status of each component.
```

---

## 🧪 API Testing Prompts

### Prompt 4: Test User Registration
```
Test the InstantLink registration API:

curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'

Show me the response and explain if it worked.
```

### Prompt 5: Test User Login
```
Test the InstantLink login API:

curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

Save the accessToken from the response - we'll need it for other tests.
```

### Prompt 6: Test Authenticated Endpoint
```
Test an authenticated endpoint. Replace YOUR_TOKEN with the token from login:

curl http://localhost:5000/api/user/profile \
  -H "Authorization: Bearer YOUR_TOKEN"

Show me my user profile.
```

### Prompt 7: Test Create Automation (Mock)
```
Test creating an automation (will fail without Instagram account, but tests the endpoint):

curl -X POST http://localhost:5000/api/automations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Test Automation",
    "keywords": ["LINK", "INFO"],
    "dmMessage": "Here is your link!",
    "dmLink": "https://example.com",
    "useFuzzyMatch": true
  }'

Explain the response (it should fail asking for an Instagram account - that's expected).
```

---

## 🔍 Database Testing Prompts

### Prompt 8: View Database with Prisma Studio
```
Open Prisma Studio to view the database:
cd backend && npx prisma studio

This opens a GUI at http://localhost:5555 where I can see all tables.
```

### Prompt 9: Check Database Tables
```
Connect to the PostgreSQL database and show me all tables:

docker exec -it instantlink-db psql -U instantlink -d instantlink -c "\dt"

Then show me the User table structure:
docker exec -it instantlink-db psql -U instantlink -d instantlink -c "\d \"User\""
```

### Prompt 10: Query Users in Database
```
Show all users in the database:

docker exec -it instantlink-db psql -U instantlink -d instantlink -c "SELECT id, email, name, plan, \"createdAt\" FROM \"User\";"
```

---

## 🐛 Debugging Prompts

### Prompt 11: Check Backend Logs
```
Show me the backend server logs to debug any issues.
If running with npm run dev, the logs should be in the terminal.
Look for any errors or warnings.
```

### Prompt 12: Check Docker Container Logs
```
Show me logs from the database containers:

docker logs instantlink-db --tail 50
docker logs instantlink-redis --tail 50

Look for any errors.
```

### Prompt 13: Reset Everything
```
Something is broken. Reset the entire InstantLink setup:

1. Stop all containers: `docker-compose -f docker-compose.db.yml down -v`
2. Remove node_modules: `rm -rf node_modules backend/node_modules frontend/node_modules`
3. Start fresh with the setup process

Walk me through each step.
```

---

## 🎨 Frontend Testing Prompts

### Prompt 14: Test Frontend Pages
```
Open the InstantLink frontend at http://localhost:5173 and test:

1. Landing page loads correctly
2. Click "Get Started" - should go to /register
3. Register a new user
4. Should redirect to dashboard
5. Check the Settings page for Instagram connection button

Tell me if each step works.
```

### Prompt 15: Test Mobile Responsiveness
```
Open Chrome DevTools (F12), enable device toolbar (Ctrl+Shift+M), 
and test InstantLink at http://localhost:5173 on:

1. iPhone 12 Pro (390x844)
2. Samsung Galaxy S20 (360x800)

Check if the mobile navigation works and the layout looks correct.
```

---

## 🔧 Development Prompts

### Prompt 16: Add a New API Endpoint
```
Help me add a new endpoint to InstantLink backend:

GET /api/health/detailed

That returns:
{
  "status": "ok",
  "database": "connected" or "disconnected",
  "redis": "connected" or "disconnected", 
  "uptime": <seconds>,
  "version": "1.0.0"
}

Create the route and controller.
```

### Prompt 17: Fix TypeScript/Lint Errors
```
Run the linter on the InstantLink project and fix any errors:

cd backend && npm run lint
cd frontend && npm run lint

Show me the errors and help me fix them.
```

### Prompt 18: Generate Test Data
```
Help me seed the InstantLink database with test data:

1. Create 3 test users
2. Create 2 Instagram accounts (mock data)
3. Create 5 automations
4. Create 100 DM logs

Write a seed script at backend/prisma/seed.js
```

---

## 📦 Production Prompts

### Prompt 19: Build for Production
```
Build InstantLink for production deployment:

1. Build frontend: `cd frontend && npm run build`
2. Check the dist folder size
3. List what files were generated

Show me the build output.
```

### Prompt 20: Environment Check
```
Check if all required environment variables are set for InstantLink:

Required:
- DATABASE_URL
- REDIS_URL
- JWT_SECRET
- JWT_REFRESH_SECRET
- META_APP_ID (optional for now)
- META_APP_SECRET (optional for now)

Read backend/.env and tell me which are missing or using defaults.
```

---

## 🚨 Common Issues & Fixes

### Issue: Port 5432 already in use
```
Port 5432 is in use. Find and stop the process:

# Find what's using port 5432
lsof -i :5432
# or on Windows
netstat -ano | findstr :5432

# Then either stop that process or change the port in docker-compose.db.yml
```

### Issue: Prisma migration fails
```
Prisma migration is failing. Reset the database:

1. docker-compose -f docker-compose.db.yml down -v
2. docker-compose -f docker-compose.db.yml up -d
3. Wait 5 seconds
4. cd backend && npx prisma migrate dev --name init

This deletes all data and starts fresh.
```

### Issue: Frontend can't connect to backend
```
Frontend shows network errors. Check:

1. Is backend running? `curl http://localhost:5000/api/health`
2. Check CORS settings in backend/src/index.js
3. Check Vite proxy in frontend/vite.config.js
4. Make sure both are running on correct ports (5000 and 5173)
```

---

## 🎯 Quick Reference Commands

```bash
# Start everything
npm run dev

# Just databases
npm run db:start
npm run db:stop

# Database GUI
npm run db:studio

# Reset database
npm run db:reset

# View containers
docker ps

# View logs
docker logs instantlink-db -f
docker logs instantlink-redis -f
```
