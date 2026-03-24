# Trump Game Scorer

A web application to track scores for card games. Built with Next.js, Prisma, SQLite, and React Query.

## Features

- **Game Types**: Support for Trump and Least Count games
  - **Trump**: 12 rounds with different trump suits (Spade → Heart → Diamond → Clover)
  - **Least Count**: 7 rounds, lowest total score wins
- **Game Management**: Create and track multiple game sessions
- **Round Scoring**: Track predictions and actual wins for each round
- **Player Tracking**: Add players and track individual scores
- **Team/Group Play**: Form flexible teams for group games
- **Leaderboard**: View all-time player rankings
- **Game History**: Review past games and results
- **Admin Dashboard**: Manage games, players, and view statistics (`/admin`)
- **Guest Play**: Play without authentication
- **Theme Toggle**: Dark/Light mode support
- **Google OAuth**: Secure login with Google

## Prerequisites

- **Node.js**: v20.x or higher
- **npm**: Comes with Node.js

Check your Node.js version:
```bash
node --version
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Go to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. Application type: **Web application**
6. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
7. Copy **Client ID** and **Client Secret**

### 3. Set Up Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL="file:./dev.db"
BETTER_AUTH_SECRET="your-secret-here"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Google OAuth (from Google Cloud Console)
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
```

Generate the `BETTER_AUTH_SECRET`:
```bash
openssl rand -base64 32
```

### 4. Initialize Database

```bash
npx prisma generate
npx prisma db push
```

### 5. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Common Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx prisma studio` | Open Prisma database GUI |
| `npx prisma db push` | Push schema changes to database |

## Troubleshooting

### Database Issues

If you encounter database errors, try resetting:

```bash
rm -f prisma/dev.db
npx prisma generate
npx prisma db push
```

### Authentication Issues

Ensure `BETTER_AUTH_SECRET` is set and `BETTER_AUTH_URL` matches your local URL exactly (including the port).

## Game Rules

### Trump

1. Each game has 12 rounds
2. Round 1: 12 cards dealt, Spade is trump
3. Round 2: 11 cards dealt, Heart is trump
4. Continue until Round 12: 1 card dealt, Clover is trump
5. Each player predicts how many "sets" they'll win
6. **Important**: Sum of predictions cannot equal the number of cards dealt
7. Score = prediction × 10 (only if prediction matches actual wins)

### Least Count

1. Each game has 7 rounds
2. All 7 cards are dealt each round
3. Each player predicts how many "sets" they'll win
4. **Important**: Sum of predictions cannot equal the number of cards dealt
5. Score = prediction × 10 (only if prediction matches actual wins)
6. Players accumulate points each round
7. **Lowest total score wins**

## Tech Stack

- **Framework**: Next.js 16.2.1 (App Router)
- **Database**: SQLite with Prisma ORM
- **Data Fetching**: TanStack React Query
- **Auth**: Better Auth with Google OAuth
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Project Structure

```
src/
├── app/              # Next.js app router pages
│   ├── api/          # API routes
│   ├── games/        # Game management pages
│   │   └── new/      # New game creation
│   │       ├── trump/       # Trump game creation
│   │       └── least-count/ # Least Count game creation
│   ├── admin/        # Admin dashboard
│   ├── players/      # Player management
│   ├── history/      # Game history
│   └── leaderboard/  # Rankings
├── components/       # React components
├── lib/             # Utilities and configurations
└── types/           # TypeScript types
```

## Routes

| Path | Description |
|------|-------------|
| `/` | Home page |
| `/games` | List of games |
| `/games/new/trump` | Create new Trump game |
| `/games/new/least-count` | Create new Least Count game |
| `/games/[id]` | View/manage specific game |
| `/history` | Game history |
| `/leaderboard` | Player rankings |
| `/admin` | Admin dashboard |
