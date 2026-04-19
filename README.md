# UTDI Partnership Management System

![Homepage](docs/assets/homepage.png)
![Dashboard](docs/assets/dashboard-home-admin.png)

A comprehensive partnership and collaboration management system for UTDI (Universitas Teknologi Digital Indonesia). Built with Next.js 16, TypeScript, Prisma ORM, and Tailwind CSS.

> Current release: **v0.1.0-alpha**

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

- **Node.js**: 18+
- **Package Manager**: Bun (recommended)
- **Database**: MySQL 8.0+ or MariaDB 10.5+
- **Environment**: copy `.env.example` and fill required values

## 🛠️ Development

```bash
# Install dependencies
bun install

# Generate Prisma client
bunx prisma generate

# Apply migrations to your local DB
bunx prisma migrate dev

# Optional seed data
bun run seed

# Run the app
bun dev

# Quality checks
bun run lint
bun run type-check
```

Create or promote the first admin account:

```bash
bun run admin:create -- --email someone@utdi.ac.id --name "John Doe"
```

Allowed domains: `@utdi.ac.id` and `@students.utdi.ac.id`.

### E2E Testing (Cypress)

```bash
# Start app with test env
bun run dev:test

# In another terminal, seed E2E users
bun run e2e:seed

# Open Cypress UI
bun run cypress:open

# Or run E2E headless
bun run cypress:run

# One-shot command (seed + run)
bun run test:e2e
```

## 🧪 Production Build

```bash
bun run build
bun start
```

## 🚢 Deployment

For Docker-based deployment, use [`docs/DOCKER_DEPLOYMENT_GUIDE.md`](docs/DOCKER_DEPLOYMENT_GUIDE.md).

That guide covers Docker Compose setup, Google OAuth, S3 dashboard access, and the recommended first-deploy bootstrap script.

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
4. Submit PR with a clear description (and screenshots for UI changes)

## 📄 License

This project is proprietary software for UTDI.
