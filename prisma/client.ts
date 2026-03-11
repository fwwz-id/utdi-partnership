import { format } from 'date-fns';

import { PrismaClient } from "@/prisma/generated/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

import env from "../lib/env";

// Prevent multiple instances in development (hot reload)
const globalForPrisma = globalThis as unknown as {
    prisma: ReturnType<typeof createPrismaClient> | undefined
};

const createPrismaClient = () => {
    const adapterOptions: ConstructorParameters<typeof PrismaMariaDb>[0] = {
        user: env.DATABASE_USER,
        password: env.DATABASE_PASSWORD,
        host: env.DATABASE_HOST,
        database: env.DATABASE_NAME,
        port: env.DATABASE_PORT,
        connectionLimit: 5,
        // Match Prisma v6 defaults + tune for Next.js dev server
        // connectionLimit: 10,
        // connectTimeout: 5_000,
        // acquireTimeout: 10_000,
        // idleTimeout: 300, // 5 minutes (in seconds, not ms!)
    }

    if (env.DATABASE_SSL) {
        adapterOptions.ssl = {
            rejectUnauthorized: true
        }
    }

    const adapter = new PrismaMariaDb(adapterOptions);

    // return new PrismaClient({
    //     adapter,
    //     log: env.DEBUG ? [
    //         { level: 'info', emit: 'stdout' },
    //         { level: 'query', emit: 'stdout' },
    //         { level: 'error', emit: 'stdout' },
    //         { level: 'warn', emit: 'stdout' }
    //     ] : [
    //         { level: 'error', emit: 'stdout' },
    //         { level: 'warn', emit: 'stdout' }
    //     ]
    // });

    const client = new PrismaClient({
        adapter,
        log: env.DEBUG ? [
            { level: 'info', emit: 'stdout' },
            { level: 'query', emit: 'stdout' },
            { level: 'error', emit: 'stdout' },
            { level: 'warn', emit: 'stdout' }
        ] : [
            { level: 'error', emit: 'stdout' },
            { level: 'warn', emit: 'stdout' }
        ]
    });

    // Optional: Set up logging handlers
    client.$on('info', ev => {
        if (env.DEBUG) {
            console.log(ev.message)
        }
    })

    client.$on('query', ev => {
        if (env.DEBUG) {
            console.log(`[${format(ev.timestamp, 'yyyy/MM/dd HH:mm:ss (OO)')}]\n` +
                `---\n` +
                `${ev.params} ==> ${ev.query}` +
                `---` +
                `[DUR: ${ev.duration}]`)
        }
    })

    return client;
};

// Re-use existing client in development to prevent connection exhaustion
export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== 'production' && !globalForPrisma.prisma) {
    globalForPrisma.prisma = prisma;
} else {
    // In production, ensure we disconnect the client when the process exits
    // to prevent hanging connections. In development, we rely on hot reload to keep the client alive.
    const disconnectPrisma = async () => {
        try {
            await prisma.$disconnect();
            console.log('Prisma client disconnected gracefully.');
        } catch (error) {
            console.error('Error disconnecting Prisma client:', error);
        }
    };

    process.on('exit', disconnectPrisma);
    process.on('SIGINT', () => {
        disconnectPrisma().then(() => process.exit(0));
    });
}
