import type { StudentCreateInput } from "../generated/models";
import type { DatabaseSeederGeneratorInterface } from "./types";

import { faker } from "@faker-js/faker";
import { StudentStatus, VisaStatus } from "../generated/enums";

export default class StudentGenerator implements DatabaseSeederGeneratorInterface<StudentCreateInput> {
    constructor(public data: Partial<StudentCreateInput> = {}) { }

    generate(): StudentCreateInput {
        const status = faker.helpers.enumValue(StudentStatus);
        const base: StudentCreateInput = {
            id: faker.string.uuid(),
            name: faker.person.fullName(),
            studentId: `STD${faker.string.numeric(8)}`,
            nationality: faker.location.country(),
            program: faker.helpers.arrayElement([
                'Computer Science',
                'Information Technology',
                'Business Administration',
                'Engineering',
                'Design'
            ]),
            status,
            visaStatus: faker.helpers.enumValue(VisaStatus),
            partnership: undefined
        }

        return { ...base, ...this.data } as StudentCreateInput;
    }
}
