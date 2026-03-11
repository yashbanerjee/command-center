# SAFE AI — Project Command Center

Internal project management dashboard for Vedha Technologies.

## Stack
- **Frontend + Backend**: Next.js 14 (App Router)
- **Database**: MongoDB (via Mongoose)
- **Hosting**: Railway

---

## Local Development

### 1. Install dependencies
```bash
npm install
```

### 2. Set environment variables
```bash
cp .env.example .env.local
# Edit .env.local and add your MongoDB URI
```

### 3. Run dev server
```bash
npm run dev
# Open http://localhost:3000
```

### 4. Seed the database
Visit `http://localhost:3000` and click **"Seed DB"** in the top-right corner.  
Or via curl:
```bash
curl -X POST http://localhost:3000/api/seed
```

---

## Deploy to Railway

### Step 1 — MongoDB Atlas (free)
1. Go to [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Create a free M0 cluster
3. Create a database user (username + password)
4. Whitelist all IPs: `0.0.0.0/0`
5. Copy the connection string:  
   `mongodb+srv://username:password@cluster.mongodb.net/safe-dashboard`

### Step 2 — Railway
1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Connect this repo
3. Add environment variable:
   - Key: `MONGODB_URI`
   - Value: your MongoDB Atlas connection string
4. Railway auto-detects Next.js and deploys

### Step 3 — Seed production DB
After deploy, visit your Railway URL and click **Seed DB** once.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/roadmaps` | List all milestones |
| POST | `/api/roadmaps` | Create milestone |
| PUT | `/api/roadmaps/[id]` | Update milestone |
| DELETE | `/api/roadmaps/[id]` | Delete milestone |
| GET | `/api/features` | List all features |
| POST | `/api/features` | Create feature |
| PUT | `/api/features/[id]` | Update feature |
| DELETE | `/api/features/[id]` | Delete feature |
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/[id]` | Update task |
| DELETE | `/api/tasks/[id]` | Delete task |
| GET | `/api/docs` | List all docs |
| POST | `/api/docs` | Create doc |
| PUT | `/api/docs/[id]` | Update doc |
| DELETE | `/api/docs/[id]` | Delete doc |
| GET | `/api/decisions` | List all decisions |
| POST | `/api/decisions` | Create decision |
| PUT | `/api/decisions/[id]` | Update decision |
| DELETE | `/api/decisions/[id]` | Delete decision |
| POST | `/api/seed` | Reset + seed DB with default data |

---

## Project Structure

```
safe-dashboard/
├── app/
│   ├── api/
│   │   ├── roadmaps/         → GET, POST + [id] PUT, DELETE
│   │   ├── features/         → GET, POST + [id] PUT, DELETE
│   │   ├── tasks/            → GET, POST + [id] PUT, DELETE
│   │   ├── docs/             → GET, POST + [id] PUT, DELETE
│   │   ├── decisions/        → GET, POST + [id] PUT, DELETE
│   │   └── seed/             → POST (reset + seed)
│   ├── globals.css
│   ├── layout.js
│   └── page.js               → Full dashboard UI
├── lib/
│   ├── db.js                 → Mongoose connection
│   └── seed.js               → Default seed data
├── models/
│   ├── Roadmap.js
│   ├── Feature.js
│   ├── Task.js
│   ├── Doc.js
│   └── Decision.js
├── railway.json              → Railway deploy config
├── .env.example
└── README.md
```
