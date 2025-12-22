import type { DocumentCreateInput } from "../generated/models";
import type { DatabaseSeederGeneratorInterface } from "./types";

import { faker } from "@faker-js/faker";

import { DocumentStatus } from "../generated/enums";

export default class DocumentGenerator implements DatabaseSeederGeneratorInterface<DocumentCreateInput> {
    constructor(public data: Partial<DocumentCreateInput> = {}) { }

    generate({ partnershipId }: { partnershipId: string }): DocumentCreateInput {
        const base: DocumentCreateInput = {
            id: faker.string.uuid(),
            type: faker.helpers.arrayElement(['MoU', 'MoA', 'IA', 'PKS', 'Supporting']),
            filename: `document_${faker.string.alphanumeric(10)}.pdf`,
            size: faker.number.int({ min: 1024, max: 10485760 }),
            mimeType: 'application/pdf',
            path: faker.system.filePath(),
            description: faker.lorem.sentence(),
            status: faker.helpers.enumValue(DocumentStatus),
            partnership: { connect: { id: partnershipId } }
        }

        return { ...base, ...this.data };
    }
}
