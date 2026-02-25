# UTDI Partnership Management System

A comprehensive partnership and collaboration management system for UTDI (Universitas Teknologi Digital Indonesia). Built with Next.js 16, TypeScript, Prisma ORM, and Tailwind CSS.

## 🎯 Overview

The UTDI Partnership Management System enables efficient management of:
- **Partners**: Global partner institutions and organizations
- **Partnerships**: Collaborative agreements and Memoranda of Understanding (MOU)
- **Activities**: Partnership-related activities and events
- **Documents**: Partnership documentation and contracts
- **Users**: Role-based access control and user management

### Key Features

- 🌐 **Multi-language Support**: English and Indonesian (via `next-intl`)
- 👥 **Role-Based Access Control**: Admin, Moderator, Requestor, and InternalViewer roles
- 📝 **Form Validation**: Zod v4 for runtime type safety
- 🔐 **Authentication**: Better Auth with session management
- 📊 **Data Management**: Prisma ORM with MySQL/MariaDB
- 🎨 **UI Components**: Shadcn/ui with custom extensions
- ✅ **Type Safety**: Full TypeScript strict mode

## 📋 Prerequisites

- **Node.js**: 18+ (Bun is recommended)
- **Package Manager**: Bun, npm, or pnpm
- **Database**: MySQL 8.0+ or MariaDB 10.5+
- **Environment Setup**: `.env.local` with required variables

## 🚀 Getting Started

### Installation

```bash
# Install dependencies (Bun preferred)
bun install

# For npm/pnpm
npm install
# or
pnpm install
```

### Database Setup

```bash
# Generate Prisma client
bunx prisma generate

# Create and apply migrations
bunx prisma migrate dev

# (Optional) Seed the database
bun run seed
```

### Development

```bash
# Start dev server on http://localhost:3000
bun dev

# Type checking
bun run type-check

# Linting
bun run lint

# Fix linting issues
bun run lint --fix
```

### Production Build

```bash
# Build production bundle
bun run build

# Start production server
bun start
```

## 📁 Project Structure

```
app/
├── [locale]/                           # i18n locale segments
│   ├── dashboard/                      # Protected dashboard routes
│   │   ├── @admin/                     # Admin-specific routes
│   │   ├── @requestor/                 # Requestor-specific routes
│   │   └── components/                 # Shared dashboard components
│   ├── (public)/                       # Public routes
│   ├── login/                          # Authentication
│   └── api/                            # API endpoints
components/
├── ui/                                 # Shadcn/ui primitives
├── animate-ui/                         # Animation components
└── icon/                               # Icon components
lib/
├── auth/                               # Authentication & authorization
├── env.ts                              # Environment variables
├── prisma.ts                           # Prisma singleton
└── utils.ts                            # Utility functions
prisma/
├── schema.prisma                       # Database schema
├── migrations/                         # Migration history
└── seed.ts                             # Database seeding
translations/
├── en.json                             # English translations
└── id.json                             # Indonesian translations
```

## 🔐 Authentication & Authorization

### User Roles

- **Admin**: Full system access, user management, approval authority
- **Moderator**: Partnership management, document review
- **Requestor**: Can submit partners and partnerships for approval
- **InternalViewer**: Read-only access to partnerships

### Protected Routes

Access is controlled via `lib/auth/helper.ts` with route patterns:

```typescript
'/:locale/dashboard/partners/add': WRITE_ROLES,      // Admin, Moderator, Requestor
'/:locale/dashboard/partnerships/add': WRITE_ROLES,  // Admin, Moderator, Requestor
'/:locale/dashboard/users': ADMIN_MODERATOR,         // Admin, Moderator only
```

### Email Requirements

All users must use UTDI email domains:
- Students: `@student.utdi.ac.id`
- Staff/Faculty: `@utdi.ac.id`

## 🛠️ Development Guidelines

### Code Style

- **Language**: TypeScript with strict mode
- **Indentation**: 2 spaces
- **Quotes**: Double quotes
- **Semicolons**: Omitted
- **Exports**: Named exports preferred

### Validation & Type Safety

All forms use **Zod v4** for runtime validation:

```typescript
const schema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
})

type FormData = z.infer<typeof schema>
```

### Component Naming

- **React Components**: PascalCase (`PartnerTable.tsx`)
- **Hooks**: camelCase (`usePartnerList.ts`)
- **Utilities**: camelCase (`formatDate.ts`)

### Database

- **Migrations**: `bunx prisma migrate dev --name <description>`
- **Type Generation**: Automatic via Prisma
- **Seeding**: Update `prisma/seed.ts` and run `bun run seed`

## 📝 Localization

Translations are managed via `next-intl` with JSON files:

```typescript
// In server components
const t = await getTranslations('dashboard.partner')

// In client components
const t = useTranslations('dashboard.partner')

t('add.admin.title')  // "Add New Partner"
t('add.requestor.title')  // "Add New Partner"
```

Always update both `en.json` and `id.json` when adding new strings.

## 🧪 Testing & Quality

```bash
# Type checking
bun run type-check

# Linting
bun run lint

# Build verification
bun run build
```

**Important**: Always run type-check and lint before committing.

## 🚢 Deployment

### Environment Variables

Required `.env.local` variables:
- `DATABASE_URL`: MySQL connection string
- `NEXTAUTH_SECRET`: Session encryption key
- `GOOGLE_CLIENT_ID`: OAuth credentials
- `GOOGLE_CLIENT_SECRET`: OAuth credentials

### Building

```bash
# Production build
bun run build

# Test production build locally
bun start
```

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Zod Validation](https://zod.dev)
- [next-intl](https://next-intl-docs.vercel.app)
- [Shadcn/ui](https://ui.shadcn.com)
- [Tailwind CSS](https://tailwindcss.com)

## 🤝 Contributing

1. Create a feature branch from `main`
2. Use Conventional Commits (`feat:`, `fix:`, `chore:`)
3. Run `bun run lint && bun run type-check` before pushing
4. Submit PR with clear description and screenshots for UI changes

## 📄 License

This project is proprietary software for UTDI.
