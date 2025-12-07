# FanSafe

AI-powered safe trading platform for K-pop photocards and merchandise.

## Features

- **AI Fraud Detection**: Automated image and text analysis using OpenAI GPT-4o
- **Multi-language Support**: English, Korean, Japanese, Chinese
- **Trust Scoring**: AI-based verification scores for listings
- **Global CDN**: Fast loading worldwide with Vercel Edge

## Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **DaisyUI** - Component library
- **Framer Motion** - Animations
- **SWR** - Data fetching
- **i18next** - Internationalization

### Backend
- **Next.js API Routes** - Serverless API
- **Drizzle ORM** - Type-safe database queries
- **Turso** - SQLite-compatible edge database
- **OpenAI API** - AI fraud detection

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- OpenAI API key

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd fansafe
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your API keys:
```env
OPENAI_API_KEY=sk-...
TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...
```

4. Generate database schema
```bash
npm run db:generate
```

5. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
fansafe/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
├── lib/                   # Utilities
│   ├── db/               # Database
│   │   ├── schema.ts     # Drizzle schema
│   │   └── client.ts     # DB client
│   ├── ai/               # AI services
│   │   └── openai.ts     # OpenAI client
│   └── i18n/             # Internationalization
│       ├── config.ts
│       └── locales/      # Translation files
├── public/               # Static files
└── drizzle/             # Database migrations
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate database migrations
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Drizzle Studio

## License

MIT
