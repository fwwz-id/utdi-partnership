
import type { PartnerCategory } from "../generated/enums";

import { faker } from "@faker-js/faker";


export function multiplier<Result>(n: number, cb: () => Result) {
    const results: Result[] = [];

    for (let i = 0; i < n; i++) {
        results.push(cb())
    }

    return results;
}

export function generateActivityName(category: PartnerCategory): string {
    const prefixes: Record<PartnerCategory, string[]> = {
        University: ['Student Exchange', 'Joint Research', 'Faculty Development'],
        Company: ['Internship Program', 'Industry Collaboration', 'Training Workshop'],
        Goverment: ['Public Policy Research', 'Community Development', 'Capacity Building'],
        NGO: ['Social Impact Project', 'Community Outreach', 'Awareness Campaign']
    };

    const prefix = faker.helpers.arrayElement(prefixes[category] || ['Collaboration Program']);

    return `${prefix}: ${faker.company.catchPhrase()}`;
}
