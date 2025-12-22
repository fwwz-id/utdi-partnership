import type { UserCreateInput } from "../generated/models";
import type { DatabaseSeederGeneratorInterface } from "./types";

import { faker } from "@faker-js/faker";

import { UserRole } from "../generated/enums";

export default class UserGenerator implements DatabaseSeederGeneratorInterface<UserCreateInput> {
    constructor(public data: Partial<UserCreateInput> = {}) { }

    generate() {
        return {
            id: faker.string.uuid(),
            email: faker.internet.email({ provider: faker.helpers.arrayElement(['utdi.ac.id', 'students.utdi.ac.id']) }),
            name: faker.person.fullName(),
            role: faker.helpers.enumValue(UserRole),
            emailVerified: faker.datatype.boolean(),
            image: faker.image.avatarGitHub(),

            ...this.data,
        }
    }
}