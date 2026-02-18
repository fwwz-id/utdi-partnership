import { format } from 'date-fns';

import { PrismaClient } from "@/prisma/generated/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

import env from "../lib/env";


declare global {
    var prisma: PrismaClient<"info" | "query" | "error">
}

const createPrismaClient = () => {
    const adapter = new PrismaMariaDb({
        user: env.DATABASE_USER,
        password: env.DATABASE_PASSWORD,
        host: env.DATABASE_HOST,
        database: env.DATABASE_NAME,
        port: env.DATABASE_PORT,
        connectionLimit: 5,
        // connectTimeout: 60000,
        // acquireTimeout: 30000
    });

    return new PrismaClient({
        adapter,
        log: [
            { level: 'info', emit: 'stdout' },
            { level: 'query', emit: 'stdout' },
            { level: 'error', emit: 'stdout' }
        ]
    });
};

const prisma = global.prisma || createPrismaClient();

if (env.NODE_ENV !== 'production') global.prisma = prisma;

prisma.$on('info', ev => {
    if (env.DEBUG) {
        console.log(ev.message)
    }
})

prisma.$on('query', ev => {
    if (env.DEBUG) {
        console.log(`[${format(ev.timestamp, 'yyyy/MM/dd HH:mm:ss (OO)')}]\n` +
            `---\n` +
            `${ev.params} ==> ${ev.query}` +
            `---` +
            `[DUR: ${ev.duration}]`)
    }
})

export { prisma };
