import type { DocumentCreateInput } from "../generated/models";
import type { DatabaseSeederGeneratorInterface } from "./types";

import { faker } from "@faker-js/faker";

import {
  DocumentStatus,
  DocumentType,
} from "../generated/enums";

export default class DocumentGenerator implements DatabaseSeederGeneratorInterface<DocumentCreateInput> {
    constructor(public data: Partial<DocumentCreateInput> = {}) { }

    generate({ partnershipId }: { partnershipId: string }): DocumentCreateInput {
        const type = this.data.type || faker.helpers.enumValue(DocumentType)
        const year = new Date().getFullYear()
        const seq = faker.string.numeric(3)
        const officialNumber =
            this.data.officialNumber ??
            (type === DocumentType.MoU ||
            type === DocumentType.MoA ||
            type === DocumentType.IA ||
            type === DocumentType.PKS
              ? `${type}/UTDI/${year}/${seq}`
              : undefined)

        const base: DocumentCreateInput = {
            id: faker.string.uuid(),
            type,
            officialNumber,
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
