# MSU Dashboard

A personal academic dashboard to help MSU students stay organized and successful throughout the semester.

## Features (MVP)

- **Dashboard**: Today/This week view with assignments, tasks, and habits
- **Quick Add**: Natural language parsing for quick task/assignment entry
- **Course Management**: Track courses, professors, and schedules
- **Assignment Tracking**: Due dates, priorities, and status management
- **Task Management**: Personal tasks with course linking
- **Habit Tracking**: Daily habits with streak tracking
- **Study Sessions**: Pomodoro timer with session logging
- **Notes**: Markdown notes per course
- **Email Notifications**: Daily digest and due date reminders

## Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui
- **Backend**: Supabase (Auth, Database, Storage)
- **Database**: PostgreSQL with Row Level Security
- **Email**: Resend
- **Deployment**: Vercel + Supabase

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd msu-dashboard
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Go to Settings > Database and run the SQL from `supabase/schema.sql`
4. Configure authentication:
   - Go to Authentication > Settings
   - Enable email authentication
   - Set site URL to `http://localhost:3000` (development)
   - Add redirect URLs: `http://localhost:3000/dashboard`

### 3. Set Up Environment Variables

1. Copy `.env.local.example` to `.env.local`
2. Fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 4. Set Up Email (Optional)

1. Sign up for [Resend](https://resend.com)
2. Get your API key and add to `.env.local`:

```env
RESEND_API_KEY=your_resend_api_key
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Test Email Notifications (Optional)

Test the email system with mock data:

```bash
# Test daily digest email
node scripts/test-email.js digest your-email@example.com

# Test due soon notification
node scripts/test-email.js due-soon your-email@example.com
```

Or use curl:
```bash
# Test daily digest
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"type": "digest", "email": "your-email@example.com"}'

# Test due soon notification  
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"type": "due-soon", "email": "your-email@example.com"}'
```

## Development Roadmap

### M0: Bootstrap ✅
- [x] Next.js setup with TypeScript and Tailwind
- [x] shadcn/ui components
- [x] Supabase integration
- [x] Authentication flow
- [x] Basic layout and navigation
- [x] Dashboard with mock data

### M1: Core CRUD ✅
- [x] Database schema implementation
- [x] Supabase setup with RLS
- [x] Environment configuration
- [x] Email notification system
- [ ] Course CRUD operations
- [ ] Assignment CRUD operations
- [ ] Task CRUD operations
- [ ] Real data integration
- [ ] Quick-add functionality

### M2: Calendar + Habits + Notifications (Ready)
- [x] Email notification system
- [x] Daily digest emails
- [x] Due soon notifications
- [x] Cron job setup
- [ ] Calendar view
- [ ] Event management
- [ ] Habit tracking system
- [ ] Pomodoro timer
- [ ] Study session logging

### M3: Notes + Personalization
- [ ] Markdown note editor
- [ ] Widget customization
- [ ] Theme toggle
- [ ] Settings page
- [ ] Data export/import

### Future: Brightspace Integration
- [ ] Research Brightspace API access
- [ ] ICS calendar import
- [ ] Assignment sync
- [ ] Grade tracking

## Project Structure

```
msu-dashboard/
├── app/                    # Next.js App Router
│   ├── (app)/             # Protected app routes
│   │   ├── dashboard/     # Dashboard page
│   │   ├── courses/       # Course management
│   │   ├── assignments/   # Assignment tracking
│   │   └── ...
│   ├── (auth)/            # Authentication routes
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/                # shadcn/ui components
│   ├── auth/              # Authentication components
│   ├── dashboard/         # Dashboard widgets
│   └── layout/            # Layout components
├── lib/                   # Utilities and configurations
│   ├── supabase/          # Supabase clients
│   ├── types.ts           # TypeScript types
│   ├── validation.ts      # Zod schemas
│   └── dates.ts           # Date utilities
└── supabase/              # Database schema
```

## Contributing

This is a personal project, but feel free to fork and adapt for your own use!

## License

MIT License - see LICENSE file for details.
