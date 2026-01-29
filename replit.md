# CallAudit.ai

AI-powered call quality assurance application for analyzing sales and support recordings.

## Overview
This application allows users to upload audio recordings of calls, automatically transcribes them using OpenAI's speech-to-text, and audits the calls against quality criteria using GPT-4.1.

## Technology Stack
- **Frontend**: React 18 with TypeScript, Vite, Tailwind CSS
- **Backend**: Express 5 (Node.js/TypeScript)
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: OpenAI (via Replit AI Integrations) for transcription and auditing
- **Audio Processing**: ffmpeg for format conversion

## Project Structure
```
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Route pages
│   │   └── main.tsx     # Entry point
│   └── index.html
├── server/              # Express backend
│   ├── index.ts         # Server entry point
│   ├── routes.ts        # API routes
│   ├── db.ts            # Database connection
│   ├── storage.ts       # Data access layer
│   └── services/        # Business logic
│       └── audit.ts     # Call auditing service
├── shared/              # Shared types/schemas
│   └── schema.ts        # Drizzle schema
├── package.json
├── vite.config.ts
└── drizzle.config.ts
```

## Key Features
- Audio file upload (MP3, WAV, WebM, M4A)
- Automatic speech-to-text transcription
- AI-powered call quality auditing
- Scoring against 10 quality questions
- Dashboard with recent audits

## Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Run production server
- `npm run db:push` - Push database schema changes

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (auto-configured)
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key (via Replit AI Integrations)
- `AI_INTEGRATIONS_OPENAI_BASE_URL` - OpenAI base URL (via Replit AI Integrations)

## API Endpoints
- `POST /api/calls/upload` - Upload and process a call recording
- `GET /api/calls` - List all calls
- `GET /api/calls/:id` - Get a specific call with audit results
