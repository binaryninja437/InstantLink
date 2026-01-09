# InstantLink 🚀

**Mobile-first Instagram DM Automation for Creators**

Turn Instagram comments into instant DMs. When fans comment your keyword, we send them the link automatically.

## Features

- ⚡ **30-Second Setup** - Get a notification when you post, paste your link, add a keyword. Done.
- 🧠 **Smart Keywords** - AI understands "I need that dress!" even if your keyword is just "DRESS"
- 📱 **Mobile-First** - Built for creators who work from their phones
- 🔒 **100% Meta Safe** - Uses official Instagram APIs, no risk of account bans
- 📊 **Analytics** - Track DMs sent, clicks, and conversion rates
- 🎯 **Lead Capture** - Collect emails in DMs, build your list

## Tech Stack

### Backend
- **Node.js** + **Express** - API server
- **PostgreSQL** + **Prisma** - Database & ORM
- **Redis** + **Bull** - Queue for rate-limited DM sending
- **Meta Graph API** - Instagram integration

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Query** - Data fetching
- **Zustand** - State management
- **PWA** - Mobile app experience

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- Meta Developer Account
- Instagram Business/Creator Account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/instantlink.git
   cd instantlink
   ```

2. **Install dependencies**
   ```bash
   npm run setup
   ```

3. **Set up environment variables**
   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env with your values
   ```

4. **Set up the database**
   ```bash
   cd backend
   npx prisma migrate dev
   npx prisma generate
   ```

5. **Start development servers**
   ```bash
   npm run dev
   ```

   This starts:
   - Backend API at `http://localhost:5000`
   - Frontend at `http://localhost:5173`

## Project Structure

```
instantlink/
├── backend/
│   ├── src/
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, error handling
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── utils/          # Helpers
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # Global state
│   │   ├── pages/          # Page components
│   │   ├── services/       # API calls
│   │   └── styles/         # CSS
│   └── package.json
│
└── package.json            # Root workspace
```

## Rate Limits

Instagram enforces strict rate limits:
- **200 DMs per hour** per account
- **24-hour messaging window** - Can only DM users who interacted in last 24h

Our queue system handles this automatically with smart pacing.

## License

MIT License
