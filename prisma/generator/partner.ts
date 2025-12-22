import type { PartnerCreateInput } from "../generated/models";
import type { DatabaseSeederGeneratorInterface } from "./types";

import { faker } from "@faker-js/faker";

import { PartnerCategory } from "../generated/enums";

export default class PartnerGenerator implements DatabaseSeederGeneratorInterface<PartnerCreateInput> {
    constructor(public data: Partial<PartnerCreateInput> = {}) { }

    generate(): PartnerCreateInput {
        return {
            id: faker.string.uuid(),
            name: faker.company.name(),
            about: faker.lorem.paragraphs(),
            address: faker.location.streetAddress(),
            country: faker.location.country(),
            website: faker.internet.url(),
            cpEmail: faker.internet.email(),
            cpName: faker.person.fullName(),
            cpPhoneNumber: faker.phone.number(),
            cpPosition: faker.person.jobTitle(),
            category: faker.helpers.enumValue(PartnerCategory)
        }
    }
}