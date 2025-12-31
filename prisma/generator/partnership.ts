import type { PartnershipCreateInput } from "../generated/models";
import type { DatabaseSeederGeneratorInterface } from "./types";

import { faker } from "@faker-js/faker";
import { PartnershipStatus } from "../generated/enums";

export default class PartnershipGenerator implements DatabaseSeederGeneratorInterface<PartnershipCreateInput> {
    constructor(public data: Partial<PartnershipCreateInput> = {}) { }

    generate({ partnerId, requestorId }: { partnerId: string, requestorId: string }): PartnershipCreateInput {
        const base: PartnershipCreateInput = {
            id: faker.string.uuid(),
            activityName: faker.company.catchPhrase(),
            activityLocation: faker.location.city(),
            activityFormat: faker.helpers.arrayElement(['Online', 'Hybrid', 'On-site']),
            activityOutput: faker.lorem.sentence(),
            status: faker.helpers.enumValue(PartnershipStatus),
            startedAt: faker.date.past(),
            endedAt: faker.date.future({ years: 2 }),
            activatedAt: faker.datatype.boolean() ? faker.date.recent() : null,
            partner: { connect: { id: partnerId } },
            requestor: { connect: { id: requestorId } },
            document: undefined,
            students: undefined
        }

        // adjust dates for certain statuses to feel realistic
        if (base.status === PartnershipStatus.Active || this.data.status === PartnershipStatus.Active) {
            base.activatedAt = faker.date.recent();
            base.endedAt = faker.date.future({ years: 1 });
        } else if (base.status === PartnershipStatus.Expired || this.data.status === PartnershipStatus.Expired) {
            base.activatedAt = faker.date.past({ years: 1 });
            base.endedAt = faker.date.recent();
        } else if (base.status === PartnershipStatus.Expiring || this.data.status === PartnershipStatus.Expiring) {
            base.activatedAt = faker.date.past({ years: 1 });
            base.endedAt = faker.date.soon({ days: 5 });
        }

        return { ...base, ...this.data };
    }
}
