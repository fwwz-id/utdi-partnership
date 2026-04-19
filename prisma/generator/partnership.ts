import type { PartnershipCreateInput } from "../generated/models";
import type { DatabaseSeederGeneratorInterface } from "./types";

import { faker } from "@faker-js/faker";
import {
  PartnershipActivityCategory,
  PartnershipStatus,
} from "../generated/enums";
import { slugify } from "@/lib/slugify";

export default class PartnershipGenerator implements DatabaseSeederGeneratorInterface<PartnershipCreateInput> {
    constructor(public data: Partial<PartnershipCreateInput> = {}) { }

    generate({ partnerId, requestorId }: { partnerId: string, requestorId: string }): PartnershipCreateInput {
        const activityName = this.data.activityName || faker.company.catchPhrase();
        const status = this.data.status || faker.helpers.enumValue(PartnershipStatus);
        const base: PartnershipCreateInput = {
            id: faker.string.uuid(),
            slug: slugify(activityName),
            activityName,
            activityLocation: faker.location.city(),
            activityFormat: faker.helpers.arrayElement(['Online', 'Hybrid', 'On-site']),
            activityOutput: faker.lorem.sentence(),
            activityCategory: faker.helpers.enumValue(PartnershipActivityCategory),
            status,
            startedAt: faker.date.past(),
            endedAt: faker.date.future({ years: 2 }),
            activatedAt: faker.datatype.boolean() ? faker.date.recent() : null,
            campusRepresentativeName: faker.person.fullName(),
            partnerRepresentativeName: faker.person.fullName(),
            partnerRepresentativePosition: faker.person.jobTitle(),
            faculty: faker.helpers.arrayElement(['FTI (Faculty of Information Technology)', 'FMB (Faculty of Management and Business)']),
            partner: { connect: { id: partnerId } },
            requestor: { connect: { id: requestorId } },
            documents: undefined,
            students: undefined
        }

        // adjust dates for certain statuses to feel realistic
        if (status === PartnershipStatus.Active) {
            base.activatedAt = faker.date.recent();
            base.endedAt = faker.date.future({ years: 1 });
        } else if (status === PartnershipStatus.Expired) {
            base.activatedAt = faker.date.past({ years: 1 });
            base.endedAt = faker.date.recent();
        } else if (status === PartnershipStatus.Expiring) {
            base.activatedAt = faker.date.past({ years: 1 });
            base.endedAt = faker.date.soon({ days: 5 });
        }

        return { ...base, ...this.data };
    }
}
