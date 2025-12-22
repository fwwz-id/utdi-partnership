import type { AnnouncementCreateInput } from "../generated/models";
import type { DatabaseSeederGeneratorInterface } from "./types";

import { faker } from "@faker-js/faker";

export default class AnnouncementGenerator implements DatabaseSeederGeneratorInterface<AnnouncementCreateInput> {
    constructor(public data: Partial<AnnouncementCreateInput> = {}) { }

    generate(): AnnouncementCreateInput {
        const base: AnnouncementCreateInput = {
            id: faker.string.uuid(),
            title: faker.lorem.sentence(),
            content: faker.lorem.paragraphs({ min: 3, max: 10 }),
            category: faker.helpers.arrayElement(['Academic', 'Event', 'Partnership', 'General', 'Important']),
            published: faker.datatype.boolean(),
            deletedAt: faker.datatype.boolean(0.1) ? faker.date.recent() : null
        }

        return { ...base, ...this.data } as AnnouncementCreateInput;
    }
}
