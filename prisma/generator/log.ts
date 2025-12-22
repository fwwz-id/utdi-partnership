import type { LogCreateInput } from "../generated/models";
import type { DatabaseSeederGeneratorInterface } from "./types";

import { faker } from "@faker-js/faker";

export default class LogGenerator implements DatabaseSeederGeneratorInterface<LogCreateInput> {
    constructor(public data: Partial<LogCreateInput> = {}) { }

    generate(): LogCreateInput {
        const base: LogCreateInput = {
            id: faker.string.uuid(),
            action: faker.helpers.arrayElement(['Login', 'Create', 'Update', 'Delete', 'View', 'Download']),
            endpoint: faker.helpers.arrayElement([
                '/api/auth/login',
                '/api/partners',
                '/api/students',
                '/api/documents',
                '/api/announcements'
            ]),
            severity: faker.helpers.arrayElement(['Error', 'Success', 'Warning', 'Info']),
            ipAddress: faker.internet.ip(),
            user: { connect: { id: faker.string.uuid() } }
        }

        return { ...base, ...this.data } as LogCreateInput;
    }
}
