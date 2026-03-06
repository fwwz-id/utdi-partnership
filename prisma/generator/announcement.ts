import type { AnnouncementCreateInput } from "../generated/models";
import type { DatabaseSeederGeneratorInterface } from "./types";

import { faker } from "@faker-js/faker";
import { slugify } from "@/lib/slugify";

export default class AnnouncementGenerator implements DatabaseSeederGeneratorInterface<AnnouncementCreateInput> {
    constructor(public data: Partial<AnnouncementCreateInput> = {}) { }

    generate(): AnnouncementCreateInput {
        const title = faker.lorem.sentence();
        const base: AnnouncementCreateInput = {
            id: faker.string.uuid(),
            title,
            slug: slugify(title),
            content: {
              type: "doc",
              content: [
                {
                  type: "paragraph",
                  content: [{ type: "text", text: faker.lorem.paragraph() }],
                },
              ],
            },
            category: faker.helpers.arrayElement(['Academic', 'Event', 'Partnership', 'General', 'Important']),
            published: faker.datatype.boolean(),
            deletedAt: faker.datatype.boolean(0.1) ? faker.date.recent() : null
        }

        return { ...base, ...this.data } as AnnouncementCreateInput;
    }
}
