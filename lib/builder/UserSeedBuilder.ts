import type { UserCreateInput } from "@/prisma/generated/models";

import { UserRole } from "@/prisma/generated/enums";

import { faker } from '@faker-js/faker';

export default class UserSeedBuilder {
    public user: UserCreateInput = {
        id: faker.string.uuid(),
        email: faker.internet.email({ provider: faker.helpers.arrayElement(['utdi.ac.id', 'students.utdi.ac.id']) }),
        name: faker.person.fullName(),
        role: faker.helpers.enumValue(UserRole),
        emailVerified: faker.datatype.boolean(),
        image: faker.image.avatarGitHub()
    };

    build() {
        return this.user;
    }

    /**
     * Method to change user name, also
     * change user email based on name given.
     * 
     * @param name 
     * @returns 
     */
    setName(name: string) {
        this.user.name = name;
        this.setEmail(name);

        return this;
    }

    setEmail(name: string) {
        this.user.email = faker.internet.email({ firstName: name, provider: faker.helpers.arrayElement(['utdi.ac.id', 'students.utdi.ac.id']) });

        return this;
    }

    setAsAdmin() {
        this.user.role = UserRole.Admin;

        return this;
    }

    setAsModerator() {
        this.user.role = UserRole.Moderator;

        return this;
    }

    setAsInternalViewer() {
        this.user.role = UserRole.Moderator;

        return this;
    }

    setAsRequestor() {
        this.user.role = UserRole.Requestor;

        return this;
    }

    setEmailVerified(verified: boolean = faker.datatype.boolean()) {
        this.user.emailVerified = verified;

        return this;
    }
}