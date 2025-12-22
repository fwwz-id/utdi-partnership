
import type PartnershipGenerator from "./partnership";

import { faker } from "@faker-js/faker";

import { PartnerCategory, PartnershipStatus, DocumentStatus } from "../generated/enums";
import DocumentGenerator from "./document";
import type { DocumentCreateInput, PartnerCreateInput, PartnershipCreateInput, UserCreateInput } from "../generated/models";


export function multiplier<Result>(n: number, cb: () => Result) {
    const results: Result[] = [];

    for (let i = 0; i < n; i++) {
        results.push(cb())
    }

    return results;
}

/**
 * Wire realistic relationships for `partner`, `partnership`, `document` entity.
 * - Partnership Status = Active : Document Status = Approved at least one
 * - Partnership Status = Expiring : Document Status = Approved at least one
 * - Partnership Status = Expired : Document Status = Approved at least one
 * - Partnership Status = Draft : Document Status = Submitted, Rejected at least one
 */
export function wirePartnerships(requestors: UserCreateInput[], partners: PartnerCreateInput[], partnerships: PartnershipGenerator[]) {

    return partnerships.map((partnership) => partnership.generate({
        requestorId: faker.helpers.arrayElement(requestors).id,
        partnerId: faker.helpers.arrayElement(partners).id!,
    }))
}

/**
 * Wire documents to partnerships with status-aligned document statuses.
 * Ensures realistic data relationships per partnership lifecycle.
 */
export function wireDocuments(partnerships: PartnershipCreateInput[]): DocumentCreateInput[] {
    const documents: DocumentCreateInput[] = [];

    for (const partnership of partnerships) {
        // Only create one document per partnership to respect the unique constraint
        const docCount = 1;

        for (let i = 0; i < docCount; i++) {
            // Align document status with partnership status
            let docStatus: DocumentStatus = DocumentStatus.Submitted;

            if (partnership.status === PartnershipStatus.Active ||
                partnership.status === PartnershipStatus.Expiring ||
                partnership.status === PartnershipStatus.Expired) {
                // Active/expiring/expired partnerships should have at least one approved doc
                docStatus = i === 0 ? DocumentStatus.Approved : faker.helpers.arrayElement([DocumentStatus.Approved, DocumentStatus.Rejected]);
            } else if (partnership.status === PartnershipStatus.Draft) {
                // Draft partnerships can have submitted or rejected docs
                docStatus = faker.helpers.arrayElement([DocumentStatus.Submitted, DocumentStatus.Rejected]);
            }

            documents.push(
                new DocumentGenerator({
                    status: docStatus
                }).generate({
                    partnershipId: partnership.id!
                })
            );
        }
    }

    return documents;
}

export function generateActivityName(category: PartnerCategory): string {
    const prefixes = {
        [PartnerCategory.University]: ['Student Exchange', 'Joint Research', 'Faculty Development'],
        [PartnerCategory.Company]: ['Internship Program', 'Industry Collaboration', 'Training Workshop'],
        [PartnerCategory.Goverment]: ['Public Policy Research', 'Community Development', 'Capacity Building'],
        [PartnerCategory.NGO]: ['Social Impact Project', 'Community Outreach', 'Awareness Campaign']
    };

    const prefix = faker.helpers.arrayElement(prefixes[category] || ['Collaboration Program']);

    return `${prefix}: ${faker.company.catchPhrase()}`;
}
