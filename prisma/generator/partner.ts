import type { PartnerCreateInput } from "../generated/models";
import type { DatabaseSeederGeneratorInterface } from "./types";

import { faker } from "@faker-js/faker";

import { PartnerCategory, PartnerRequestStatus } from "../generated/enums";
import { slugify } from "@/lib/slugify";

export default class PartnerGenerator implements DatabaseSeederGeneratorInterface<PartnerCreateInput> {
    constructor(public data: Pick<PartnerCreateInput, "requestor"> & Partial<PartnerCreateInput>) { }

    generate(): PartnerCreateInput {
        const name = faker.company.name();
        return {
            id: faker.string.uuid(),
            slug: slugify(name),
            name,
            about: faker.lorem.paragraphs(),
            address: faker.location.streetAddress(),
            country: faker.location.country(),
            website: faker.internet.url(),
            cpEmail: faker.internet.email(),
            cpName: faker.person.fullName(),
            cpPhoneNumber: faker.phone.number({ style: 'international' }).replace('+', ''),
            cpPosition: faker.person.jobTitle(),
            category: faker.helpers.enumValue(PartnerCategory),
            requestStatus: faker.helpers.enumValue(PartnerRequestStatus),
            ...this.data,
        }
    }
}