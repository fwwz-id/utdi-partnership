import { PartnerCategory } from "@/prisma/generated/enums";
import { PartnerCreateInput } from "@/prisma/generated/models";
import { faker } from "@faker-js/faker";

export default class PartnerSeedBuidler {
    public partner: PartnerCreateInput = {
        id: faker.string.uuid(),
        name: faker.company.name(),
        about: faker.lorem.paragraphs(),
        address: faker.location.streetAddress(),
        country: faker.location.country(),
        cpEmail: faker.internet.email(),
        cpName: faker.person.fullName(),
        cpPhoneNumber: faker.phone.number(),
        cpPosition: faker.person.jobTitle(),
        category: faker.helpers.enumValue(PartnerCategory)
    }

    setName(name: string) {
        this.partner.name = name;

        return this;
    }

    setAbout(about: string) {
        this.partner.about = about;

        return this;
    }

    setCpName(name: string) {
        this.partner.cpName = name;
        this.setCpEmail({ name });

        return this;
    }

    setCpEmail({ name, domain }: { name?: string, domain?: string }) {
        name ||= this.partner.name;
        domain ||= faker.internet.domainName()

        this.partner.cpEmail = faker.internet.email({ firstName: name, provider: domain })

        return this;
    }
}